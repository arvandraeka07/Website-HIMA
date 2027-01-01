import type { Metadata } from "next";
import { ShieldCheck, UserCheck, UserX } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { ROLE_LABELS } from "@/lib/constants";
import { isRole } from "@/lib/permissions";
import { cn, formatDate, getInitials } from "@/lib/utils";
import type { RoleName } from "@/types/content";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { InviteUserForm, UserEditForm } from "./UserForms";

export const metadata: Metadata = { title: "Pengguna" };
export const dynamic = "force-dynamic";

interface ProfileRow {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  roles: { name: string } | null;
}

export default async function AdminPenggunaPage() {
  const profile = await requireRole(["super_admin"]);
  const admin = createAdminClient();

  if (!admin) {
    return (
      <>
        <AdminHeader title="Pengguna" />
        <Panel className="p-6 text-sm text-muted">
          Manajemen pengguna memerlukan <code className="font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
          pada environment server. Kunci ini tidak boleh diekspos ke browser.
        </Panel>
      </>
    );
  }

  const { data, error } = await admin
    .from("profiles")
    .select("id, user_id, full_name, email, is_active, created_at, roles(name)")
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <>
        <AdminHeader title="Pengguna" />
        <Panel className="p-6 text-sm text-danger">
          Gagal memuat data pengguna: {error.message}
        </Panel>
      </>
    );
  }

  const users = ((data ?? []) as unknown as ProfileRow[]).map((row) => ({
    ...row,
    role: isRole(row.roles?.name) ? row.roles?.name ?? null : null,
  }));
  const activeCount = users.filter((user) => user.is_active).length;
  const superAdminCount = users.filter(
    (user) => user.is_active && user.role === "super_admin",
  ).length;

  return (
    <>
      <AdminHeader
        eyebrow="Sistem"
        title="Manajemen Pengguna"
        description="Undang pengurus sebagai Editor, Admin, atau Super Admin. Nonaktifkan akun untuk mencabut akses tanpa menghapus data. Hanya Super Admin yang dapat mengelola halaman ini."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="eyebrow text-muted">Total pengguna</p>
          <p className="mt-2 font-display text-3xl leading-none text-ink">{users.length}</p>
        </Panel>
        <Panel className="p-4">
          <p className="eyebrow text-muted">Aktif</p>
          <p className="mt-2 font-display text-3xl leading-none text-ink">{activeCount}</p>
        </Panel>
        <Panel className="p-4">
          <p className="eyebrow text-muted">Super Admin aktif</p>
          <p className="mt-2 font-display text-3xl leading-none text-ink">{superAdminCount}</p>
        </Panel>
      </div>

      <Panel className="mb-6">
        <div className="flex items-start gap-3 border-b-2 border-dashed border-line px-5 py-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
          <div>
            <h2 className="font-display text-2xl leading-none text-ink">Undang pengguna baru</h2>
            <p className="mt-1.5 text-sm text-muted">
              Pengguna menerima email undangan resmi dari Supabase Auth. Pastikan alamat email
              aktif dan benar sebelum mengirim undangan.
            </p>
          </div>
        </div>
        <div className="px-5 py-5">
          <InviteUserForm />
        </div>
      </Panel>

      <Panel>
        <div className="border-b-2 border-dashed border-line px-5 py-4">
          <h2 className="font-display text-2xl leading-none text-ink">Daftar pengguna</h2>
          <p className="mt-1.5 text-sm text-muted">
            Perubahan peran dan status aktif langsung berlaku pada permintaan berikutnya.
          </p>
        </div>

        <ul className="divide-y divide-line">
          {users.length === 0 ? (
            <li className="px-5 py-6 text-sm text-muted">Belum ada pengguna terdaftar.</li>
          ) : null}
          {users.map((user) => {
            const isSelf = user.id === profile.id;
            const role: RoleName = user.role ?? "editor";
            return (
              <li key={user.id} className="px-5 py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-ink/10 bg-mist font-display text-base text-ink"
                      aria-hidden="true"
                    >
                      {getInitials(user.full_name)}
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-medium leading-snug text-ink">
                        {user.full_name}
                        {isSelf ? (
                          <span className="rounded-full border-2 border-ink/10 bg-sun px-2 py-0.5 text-ink eyebrow text-forest">
                            Anda
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 break-all text-xs text-muted">{user.email}</p>
                      <p className="mt-1 text-xs text-muted">
                        {ROLE_LABELS[role]} · Bergabung {formatDate(user.created_at)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 self-start border px-2 py-0.5 eyebrow",
                      user.is_active
                        ? "border-success/25 bg-success-soft text-success"
                        : "border-ink/10 bg-mist text-muted",
                    )}
                  >
                    {user.is_active ? (
                      <UserCheck className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <UserX className="h-3 w-3" aria-hidden="true" />
                    )}
                    {user.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer eyebrow text-muted transition-colors hover:text-ink">
                    Ubah peran & status
                  </summary>
                  <div className="mt-4 rounded-2xl border-2 border-ink/10 bg-mist/40 p-4">
                    <UserEditForm
                      profileId={user.id}
                      fullName={user.full_name}
                      role={role}
                      isActive={user.is_active}
                      isSelf={isSelf}
                    />
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </Panel>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Sistem selalu menjaga minimal satu Super Admin aktif dan mencegah Anda menonaktifkan akun
        sendiri. Untuk menghapus pengguna sepenuhnya, lakukan melalui dashboard Supabase Auth
        (profil akan terhapus otomatis melalui cascade).
      </p>
    </>
  );
}
