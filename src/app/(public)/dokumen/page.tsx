import type { Metadata } from "next";
import Link from "next/link";
import { Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublicDocuments } from "@/lib/queries/public";
import { getPublicDocumentUrl } from "@/lib/storage";
import { formatDate, formatFileSize } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dokumen",
  description:
    "Dokumen resmi HIMA ITB AAS Indonesia, termasuk Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) HIMA 2027.",
  path: "/dokumen",
});

export const revalidate = 60;

export default async function DokumenPage() {
  const documents = await getPublicDocuments();

  return (
    <>
      <PageHeader
        eyebrow="Dokumen"
        title="Dokumen & AD/ART."
        description="Dokumen resmi organisasi yang dapat diakses publik. Dokumen internal pengurus dikelola terpisah dan tidak ditampilkan di halaman ini."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {documents.length > 0 ? (
            <ul className="divide-y divide-line border-y border-line">
              {documents.map((doc) => (
                <li
                  key={doc.id}
                  className="grid gap-4 py-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6"
                >
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-forest-soft text-forest"
                    aria-hidden="true"
                  >
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {doc.category ? (
                        <span className="rounded-full border border-line bg-sun px-3 py-1 text-[11px] font-bold leading-none text-ink">
                          {doc.category}
                        </span>
                      ) : null}
                      <span className="text-xs font-medium text-muted">
                        {doc.mime_type ?? "Dokumen"} · {formatFileSize(doc.file_size)} ·{" "}
                        {formatDate(doc.created_at)}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-[1.6rem] leading-tight text-ink sm:text-3xl">
                      {doc.title}
                    </h2>
                    {doc.description ? (
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {doc.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="sm:flex sm:justify-end">
                    <a
                      href={getPublicDocumentUrl(doc.file_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-pop shrink-0"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Buka dokumen
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Belum ada dokumen publik."
              description="Dokumen resmi yang dapat diakses publik akan tampil di halaman ini."
            />
          )}

          <p className="mt-10 max-w-3xl border-t border-line pt-6 text-sm leading-relaxed text-muted">
            Seluruh dokumen yang ditampilkan merupakan dokumen resmi HIMA ITB AAS Indonesia. Untuk
            memperoleh dokumen lain atau memverifikasi keasliannya, hubungi pengurus melalui{" "}
            <Link
              href="/kontak"
              className="font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4"
            >
              halaman kontak
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
