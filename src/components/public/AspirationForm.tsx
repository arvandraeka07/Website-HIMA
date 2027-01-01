"use client";

import { useRef, useState } from "react";
import { Mail, Send } from "lucide-react";

const TOPICS = [
  "Aspirasi mahasiswa",
  "Informasi organisasi",
  "Kerja sama",
  "Lainnya",
];

/**
 * Kotak aspirasi berbasis mailto: membuka aplikasi email pengguna,
 * tanpa backend dan tanpa animasi "terkirim" palsu.
 */
export function AspirationForm({ email }: { email: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [hint, setHint] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const contact = String(data.get("contact") ?? "").trim();
    const topic = String(data.get("topic") ?? TOPICS[0]).trim();
    const message = String(data.get("message") ?? "").trim();

    if (!name || !message) {
      setHint("Isi nama dan pesan dulu, ya.");
      return;
    }

    const subject = `[Kotak Aspirasi HIMA] ${topic} — ${name}`;
    const body = [
      `Nama: ${name}`,
      contact ? `Kontak: ${contact}` : null,
      `Perihal: ${topic}`,
      "",
      message,
    ]
      .filter((line): line is string => line !== null)
      .join("\n");

    setHint("Aplikasi email kamu akan terbuka dengan draf pesan ini.");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <div className="card-flat bg-paper p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-sun text-ink">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-[1.8rem] leading-[1.08] text-ink sm:text-[2.1rem]">
            Tulis di kotak aspirasi.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Pesan akan dibuka di aplikasi email kamu sebagai draf untuk dikirim ke{" "}
            <span className="break-all font-semibold text-forest">{email}</span>. Website ini tidak
            mengirim atau menyimpan pesan.
          </p>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate={false}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="aspiration-name" className="block text-sm font-bold text-ink">
              Nama <span className="text-clay">*</span>
            </label>
            <input
              id="aspiration-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none"
              placeholder="Nama kamu"
            />
          </div>
          <div>
            <label htmlFor="aspiration-contact" className="block text-sm font-bold text-ink">
              Kontak <span className="font-medium text-muted">(opsional)</span>
            </label>
            <input
              id="aspiration-contact"
              name="contact"
              type="text"
              autoComplete="email"
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none"
              placeholder="Email atau nomor HP"
            />
          </div>
        </div>

        <div>
          <label htmlFor="aspiration-topic" className="block text-sm font-bold text-ink">
            Perihal
          </label>
          <select
            id="aspiration-topic"
            name="topic"
            defaultValue={TOPICS[0]}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
          >
            {TOPICS.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="aspiration-message" className="block text-sm font-bold text-ink">
            Pesan <span className="text-clay">*</span>
          </label>
          <textarea
            id="aspiration-message"
            name="message"
            rows={5}
            required
            className="mt-1.5 w-full rounded-lg border border-line bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted/70 focus:border-forest focus:outline-none"
            placeholder="Tulis aspirasi, pertanyaan, atau ajakan kerja sama…"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button type="submit" className="btn-pop">
            <Send className="h-4 w-4" aria-hidden="true" />
            Buka aplikasi email
          </button>
          <p className="text-xs leading-relaxed text-muted">
            Tombol ini memakai mailto — tidak ada pengiriman langsung dari website.
          </p>
        </div>
        {hint ? (
          <p role="status" className="text-sm font-semibold text-forest">
            {hint}
          </p>
        ) : null}
      </form>
    </div>
  );
}
