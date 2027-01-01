#!/usr/bin/env node
/**
 * Backup mingguan: dump database PostgreSQL + unduh seluruh objek Storage Supabase,
 * arsipkan ke .tar.gz, opsional unggah ke S3/R2, lalu bersihkan arsip lama.
 *
 * Environment wajib:
 *   SUPABASE_DB_URL (atau DATABASE_URL)  — connection string Postgres (Session pooler / direct)
 *   SUPABASE_SERVICE_ROLE_KEY            — untuk membaca Storage
 *   NEXT_PUBLIC_SUPABASE_URL             — URL proyek Supabase
 * Environment opsional:
 *   BACKUP_DIR (default: backups)
 *   BACKUP_RETENTION_DAYS (default: 84 — 12 minggu; gunakan 56–84 untuk 8–12 minggu)
 *   BACKUP_S3_BUCKET + AWS_ACCESS_KEY_ID + AWS_SECRET_ACCESS_KEY + AWS_ENDPOINT_URL_S3 (untuk R2/S3)
 *   PG_DUMP_BIN (default: pg_dump)
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const BUCKETS = ["media", "documents", "private-documents"];

function log(message) {
  console.log(`[backup] ${message}`);
}

function fail(message) {
  console.error(`[backup] ERROR: ${message}`);
  process.exit(1);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", stdio: options.stdio ?? "pipe" });
  if (result.error) throw new Error(`${command} tidak dapat dijalankan: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`${command} gagal (kode ${result.status}): ${(result.stderr || result.stdout || "").trim()}`);
  }
  return result.stdout;
}

function dateStamp(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function ensureDir(dir) {
  mkdirSync(dir, { recursive: true });
}

// ---------------------------------------------------------------------------
// Database dump
// ---------------------------------------------------------------------------
function dumpDatabase(dbUrl, targetFile) {
  const pgDump = process.env.PG_DUMP_BIN || "pg_dump";
  log(`Menjalankan pg_dump ke ${targetFile}`);
  run(pgDump, [
    "--dbname",
    dbUrl,
    "--no-owner",
    "--no-privileges",
    "--format=plain",
    "--file",
    targetFile,
  ]);
  const size = statSync(targetFile).size;
  if (size < 100) throw new Error("Hasil pg_dump kosong atau terlalu kecil. Periksa SUPABASE_DB_URL.");
  log(`Dump database selesai (${(size / 1024).toFixed(1)} KB)`);
}

// ---------------------------------------------------------------------------
// Storage download (rekursif via Supabase Storage API)
// ---------------------------------------------------------------------------
async function listObjectsRecursive(baseUrl, serviceKey, bucket, prefix = "") {
  const objects = [];
  const limit = 1000;
  let offset = 0;

  for (;;) {
    const url = `${baseUrl}/storage/v1/object/list/${encodeURIComponent(bucket)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prefix,
        limit,
        offset,
        sortBy: { column: "name", order: "asc" },
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`Gagal listing bucket ${bucket} (${response.status}): ${text.slice(0, 200)}`);
    }
    const entries = await response.json();
    if (!Array.isArray(entries) || entries.length === 0) break;

    for (const entry of entries) {
      if (!entry.name) continue;
      const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      const isFolder = entry.id === null && entry.metadata === null;
      if (isFolder) {
        objects.push(...(await listObjectsRecursive(baseUrl, serviceKey, bucket, fullPath)));
      } else {
        objects.push({ name: fullPath, size: entry.metadata?.size ?? 0 });
      }
    }

    if (entries.length < limit) break;
    offset += limit;
  }
  return objects;
}

async function backupStorage(baseUrl, serviceKey, storageDir) {
  const manifest = [];
  let totalBytes = 0;

  for (const bucket of BUCKETS) {
    let objects = [];
    try {
      objects = await listObjectsRecursive(baseUrl, serviceKey, bucket);
    } catch (error) {
      // Bucket yang belum dibuat tidak menggagalkan backup bucket lain.
      log(`Peringatan bucket ${bucket}: ${error.message}`);
      manifest.push({ bucket, skipped: true, error: String(error.message) });
      continue;
    }
    log(`Bucket ${bucket}: ${objects.length} objek`);

    for (const object of objects) {
      const downloadUrl = `${baseUrl}/storage/v1/object/authenticated/${encodeURIComponent(bucket)}/${object.name
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
      const response = await fetch(downloadUrl, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      if (!response.ok) {
        throw new Error(`Gagal mengunduh ${bucket}/${object.name} (${response.status})`);
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      const destination = path.join(storageDir, bucket, ...object.name.split("/"));
      ensureDir(path.dirname(destination));
      writeFileSync(destination, buffer);
      totalBytes += buffer.length;
      manifest.push({ bucket, path: object.name, bytes: buffer.length });
    }
  }

  writeFileSync(
    path.join(storageDir, "..", "storage-manifest.json"),
    JSON.stringify({ generated_at: new Date().toISOString(), files: manifest }, null, 2),
  );
  log(`Total objek Storage diunduh: ${manifest.filter((item) => !item.skipped).length} (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);
}

// ---------------------------------------------------------------------------
// Arsip & retensi
// ---------------------------------------------------------------------------
function archiveFolder(folder, archivePath) {
  log(`Membuat arsip ${archivePath}`);
  run("tar", ["-czf", archivePath, "-C", folder, "."]);
  log(`Arsip dibuat (${(statSync(archivePath).size / 1024 / 1024).toFixed(2)} MB)`);
}

function optionalUpload(archivePath) {
  const bucket = process.env.BACKUP_S3_BUCKET;
  if (!bucket) {
    log("BACKUP_S3_BUCKET tidak diisi — lewati unggah S3/R2.");
    return;
  }
  try {
    run("aws", ["s3", "cp", archivePath, `s3://${bucket}/${path.basename(archivePath)}`]);
    log(`Arsip diunggah ke s3://${bucket}/${path.basename(archivePath)}`);
  } catch (error) {
    throw new Error(`Unggah S3/R2 gagal: ${error.message}`);
  }
}

function cleanupOldBackups(backupRoot, retentionDays) {
  if (!existsSync(backupRoot)) return;
  const cutoff = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
  for (const name of readdirSync(backupRoot)) {
    if (!/^hima-backup-\d{4}-\d{2}-\d{2}\.tar\.gz$/.test(name)) continue;
    const fullPath = path.join(backupRoot, name);
    if (statSync(fullPath).mtimeMs < cutoff) {
      rmSync(fullPath, { force: true });
      log(`Menghapus arsip lama: ${name}`);
    }
  }
}

async function main() {
  const dbUrl = (process.env.SUPABASE_DB_URL || process.env.DATABASE_URL || "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const retentionDays = Math.max(56, Math.min(90, Number(process.env.BACKUP_RETENTION_DAYS || 84)));
  const backupRoot = path.resolve(process.env.BACKUP_DIR || "backups");

  if (!dbUrl) fail("SUPABASE_DB_URL atau DATABASE_URL belum diisi.");
  if (!serviceKey || serviceKey.length < 20) fail("SUPABASE_SERVICE_ROLE_KEY belum diisi.");
  if (!supabaseUrl.startsWith("http")) fail("NEXT_PUBLIC_SUPABASE_URL belum diisi dengan benar.");

  const stamp = dateStamp();
  const workDir = path.join(backupRoot, `hima-backup-${stamp}`);
  const storageDir = path.join(workDir, "storage");
  ensureDir(storageDir);

  dumpDatabase(dbUrl, path.join(workDir, "database.sql"));
  await backupStorage(supabaseUrl, serviceKey, storageDir);

  writeFileSync(
    path.join(workDir, "README-RESTORE.txt"),
    [
      `Backup HIMA ITB AAS Portal — ${new Date().toISOString()}`,
      "",
      "Isi arsip:",
      "  database.sql         — dump SQL penuh (schema + data + RLS + fungsi)",
      "  storage/             — berkas dari bucket media, documents, private-documents",
      "  storage-manifest.json — daftar objek yang diunduh",
      "",
      "Panduan restore lengkap ada di README.md repositori (bagian Backup & Restore).",
      "",
    ].join("\n"),
  );

  const archivePath = path.join(backupRoot, `hima-backup-${stamp}.tar.gz`);
  archiveFolder(workDir, archivePath);
  rmSync(workDir, { recursive: true, force: true });

  optionalUpload(archivePath);
  cleanupOldBackups(backupRoot, retentionDays);

  log(`Selesai. Retensi ${retentionDays} hari.`);
}

main().catch((error) => fail(error?.message ?? String(error)));
