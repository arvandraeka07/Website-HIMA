import type { Metadata } from "next";
import { Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/EmptyState";
import { getPublicDocuments } from "@/lib/queries/public";
import { getPublicDocumentUrl } from "@/lib/storage";
import { formatDate, formatFileSize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dokumen",
  description:
    "Dokumen resmi HIMA ITB AAS Indonesia, termasuk Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) HIMA 2027.",
};

export const revalidate = 60;

export default async function DokumenPage() {
  const documents = await getPublicDocuments();

  return (
    <>
      <PageHeader
        eyebrow="Dokumen"
        title={
          <>
            Dokumen & <em className="highlight">AD/ART.</em>
          </>
        }
        description="Dokumen resmi organisasi yang dapat diakses publik. Dokumen internal pengurus dikelola terpisah dan tidak ditampilkan di halaman ini."
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="container-editorial">
          {documents.length > 0 ? (
            <ul className="space-y-4">
              {documents.map((doc, index) => (
                <li key={doc.id}>
                  <Reveal delay={Math.min(index, 4) * 0.05}>
                    <article className="card-pop grid gap-5 p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-7 sm:p-7">
                      <span className="flex h-14 w-14 -rotate-3 items-center justify-center rounded-2xl border-2 border-ink/10 bg-forest-soft font-display text-xl text-forest transition-transform duration-300 group-hover:rotate-0">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {doc.category ? (
                            <span className="rounded-full border-2 border-ink/10 bg-sun px-3 py-1 text-[11px] font-bold leading-none text-ink">
                              {doc.category}
                            </span>
                          ) : null}
                          <span className="text-xs font-medium text-muted">
                            {doc.mime_type ?? "Dokumen"} · {formatFileSize(doc.file_size)} ·{" "}
                            {formatDate(doc.created_at)}
                          </span>
                        </div>
                        <h2 className="mt-2.5 font-display text-3xl leading-[1.05] text-ink">
                          {doc.title}
                        </h2>
                        {doc.description ? (
                          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">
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
                    </article>
                  </Reveal>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Belum ada dokumen publik."
              description="Dokumen resmi yang dapat diakses publik akan tampil di halaman ini."
            />
          )}

          <div className="mt-12 flex items-start gap-4 rounded-[1.75rem] border-2 border-ink/10 bg-sun-soft p-6 sm:p-7">
            <span className="flex h-10 w-10 shrink-0 -rotate-6 items-center justify-center rounded-full border-2 border-ink/10 bg-sun text-ink">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="max-w-3xl text-sm leading-relaxed text-ink-soft/85">
              Seluruh dokumen yang ditampilkan merupakan dokumen resmi HIMA ITB AAS Indonesia. Untuk
              memperoleh dokumen lain atau memverifikasi keaslian dokumen, silakan hubungi pengurus
              melalui kanal resmi yang tercantum di halaman kontak.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
