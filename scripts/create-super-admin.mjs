#!/usr/bin/env node
/**
 * Membuat / menaikkan pengguna menjadi Super Admin pertama.
 *
 * Pemakaian:
 *   node scripts/create-super-admin.mjs --email admin@domain.or.id --name "Nama Admin" [--password "kata-sandi-kuat"]
 *
 * Membaca kredensial dari environment atau file .env.local (tidak di-commit).
 * Memerlukan: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.
 */
import { readFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const path = ".env.local";
  if (!existsSync(path)) return;
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith("--")) {
      args[key] = next;
      i += 1;
    } else {
      args[key] = "true";
    }
  }
  return args;
}

function fail(message) {
  console.error(`\n[create-super-admin] ${message}\n`);
  process.exit(1);
}

async function findUserByEmail(admin, email) {
  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(error.message);
    const match = data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (match) return match;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function main() {
  loadEnvLocal();
  const args = parseArgs(process.argv.slice(2));
  const email = (args.email ?? "").trim().toLowerCase();
  const fullName = (args.name ?? "").trim();
  let password = (args.password ?? "").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("Sertakan --email yang valid. Contoh: node scripts/create-super-admin.mjs --email admin@hima-itbaas.or.id --name \"Nama Admin\"");
  }
  if (fullName.length < 2) {
    fail("Sertakan --name minimal 2 karakter.");
  }
  if (password && password.length < 8) {
    fail("--password minimal 8 karakter.");
  }

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url.startsWith("http") || serviceKey.length < 20) {
    fail("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY harus tersedia di environment atau .env.local.");
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: roleRow, error: roleError } = await admin
    .from("roles")
    .select("id")
    .eq("name", "super_admin")
    .maybeSingle();
  if (roleError || !roleRow) {
    fail("Peran super_admin tidak ditemukan. Jalankan migrasi SQL di folder supabase/migrations terlebih dahulu.");
  }

  let user = await findUserByEmail(admin, email);
  let generatedPassword = null;

  if (!user) {
    if (!password) {
      generatedPassword = randomBytes(12).toString("base64url");
      password = generatedPassword;
    }
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error || !data.user) fail(`Gagal membuat pengguna: ${error?.message ?? "tidak diketahui"}`);
    user = data.user;
    console.log(`[create-super-admin] Pengguna Auth dibuat: ${email}`);
  } else {
    console.log(`[create-super-admin] Pengguna Auth sudah ada: ${email}`);
    const { error } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...(user.user_metadata ?? {}), full_name: fullName },
      ...(password ? { password } : {}),
    });
    if (error) fail(`Gagal memperbarui pengguna Auth: ${error.message}`);
  }

  const { data: profile, error: profileFetchError } = await admin
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileFetchError) fail(`Gagal membaca profil: ${profileFetchError.message}`);

  if (profile) {
    const { error } = await admin
      .from("profiles")
      .update({ full_name: fullName, role_id: roleRow.id, is_active: true })
      .eq("id", profile.id);
    if (error) fail(`Gagal memperbarui profil: ${error.message}`);
  } else {
    const { error } = await admin.from("profiles").insert({
      user_id: user.id,
      full_name: fullName,
      email,
      role_id: roleRow.id,
      is_active: true,
    });
    if (error) fail(`Gagal membuat profil: ${error.message}`);
  }

  console.log("\n[create-super-admin] Selesai. Akun Super Admin siap digunakan.");
  console.log(`  Email : ${email}`);
  if (generatedPassword) {
    console.log(`  Kata sandi sementara : ${generatedPassword}`);
    console.log("  Segera ganti kata sandi setelah login melalui menu lupa kata sandi / pengaturan akun.");
  } else if (!password) {
    console.log("  Kata sandi : (tidak diubah — gunakan kata sandi yang sudah ada)");
  }
  console.log("  Login : /admin/login\n");
}

main().catch((error) => fail(error?.message ?? String(error)));
