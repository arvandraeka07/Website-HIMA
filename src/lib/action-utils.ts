export function translateDbError(message: string): string {
  if (message.includes("duplicate key") || message.includes("unique constraint")) {
    return "Slug sudah digunakan oleh konten lain. Gunakan slug yang berbeda.";
  }
  if (message.toLowerCase().includes("row-level security")) {
    return "Anda tidak memiliki izin untuk melakukan tindakan ini.";
  }
  if (message.includes("organization_periods_single_active_idx")) {
    return "Masih ada periode aktif lain. Nonaktifkan periode tersebut terlebih dahulu.";
  }
  return `Permintaan gagal diproses: ${message}`;
}
