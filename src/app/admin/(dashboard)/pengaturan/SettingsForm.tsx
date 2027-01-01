"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import type { SiteSettings } from "@/types/content";
import { Field, FormAlert, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveSettingsAction } from "./actions";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [state, action, pending] = useActionState(saveSettingsAction, IDLE_FORM_STATE);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-6" noValidate>
      <FormAlert state={state} />

      <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl leading-none text-ink">Identitas & deskripsi</h2>
          <p className="mt-1.5 text-sm text-muted">
            Deskripsi singkat organisasi yang digunakan untuk metadata mesin pencari dan bagian
            pengantar situs.
          </p>
        </div>
        <Field
          label="Deskripsi website"
          htmlFor="site_description"
          required
          hint="10–500 karakter. Jangan mencantumkan klaim yang belum terverifikasi."
          errors={fieldErrors?.site_description}
        >
          <textarea
            id="site_description"
            name="site_description"
            defaultValue={initial.site_description}
            rows={3}
            required
            maxLength={500}
            className={adminInput}
          />
        </Field>
        <Field
          label="Alamat sekretariat"
          htmlFor="address"
          required
          hint="Alamat resmi yang tampil di footer dan halaman Kontak."
          errors={fieldErrors?.address}
        >
          <input
            id="address"
            name="address"
            defaultValue={initial.address}
            required
            maxLength={300}
            className={adminInput}
          />
        </Field>
      </section>

      <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl leading-none text-ink">Tautan resmi</h2>
          <p className="mt-1.5 text-sm text-muted">
            Gunakan hanya akun media sosial dan situs kampus yang resmi.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="URL Instagram resmi"
            htmlFor="instagram_url"
            required
            hint="Contoh: https://www.instagram.com/hima_itbaas/"
            errors={fieldErrors?.instagram_url}
          >
            <input
              id="instagram_url"
              name="instagram_url"
              type="url"
              defaultValue={initial.instagram_url}
              required
              className={adminInput}
            />
          </Field>
          <Field
            label="URL situs kampus"
            htmlFor="campus_url"
            required
            hint="Contoh: https://itbaas.ac.id/"
            errors={fieldErrors?.campus_url}
          >
            <input
              id="campus_url"
              name="campus_url"
              type="url"
              defaultValue={initial.campus_url}
              required
              className={adminInput}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-5 rounded-2xl border-2 border-ink/10 bg-paper p-5 sm:p-6">
        <div>
          <h2 className="font-display text-2xl leading-none text-ink">Kontak resmi</h2>
          <p className="mt-1.5 text-sm text-muted">
            Biarkan kosong bila email atau nomor telepon resmi belum tersedia. Situs akan
            menampilkan keterangan bahwa kontak belum dicantumkan, bukan data karangan.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Email resmi (opsional)"
            htmlFor="contact_email"
            errors={fieldErrors?.contact_email}
          >
            <input
              id="contact_email"
              name="contact_email"
              type="email"
              defaultValue={initial.contact_email}
              maxLength={320}
              placeholder="nama@domain-resmi"
              className={adminInput}
            />
          </Field>
          <Field
            label="Nomor telepon/WhatsApp (opsional)"
            htmlFor="contact_phone"
            errors={fieldErrors?.contact_phone}
          >
            <input
              id="contact_phone"
              name="contact_phone"
              type="tel"
              defaultValue={initial.contact_phone}
              maxLength={40}
              placeholder="+62…"
              className={adminInput}
            />
          </Field>
        </div>
      </section>

      <div className="flex justify-end">
        <SubmitButton pending={pending} className={adminBtnPrimary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Simpan pengaturan
        </SubmitButton>
      </div>
    </form>
  );
}
