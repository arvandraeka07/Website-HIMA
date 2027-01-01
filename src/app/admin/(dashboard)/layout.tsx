import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireStaff } from "@/lib/auth";
import { signOutAction } from "@/app/admin/auth-actions";

export const metadata: Metadata = {
  title: {
    default: "Dashboard Pengurus",
    template: "%s | Dashboard HIMA",
  },
  robots: { index: false, follow: false },
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireStaff();

  return (
    <AdminShell
      role={profile.role}
      fullName={profile.full_name}
      email={profile.email}
      signOut={signOutAction}
    >
      {children}
    </AdminShell>
  );
}
