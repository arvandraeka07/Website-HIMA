"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { Field, FormAlert, SlugInput, SubmitButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminInput } from "@/components/admin/ui";
import { saveCategoryAction } from "./actions";

/** Form tambah kategori berita (khusus Admin/Super Admin). */
export function CategoryForm() {
  const [state, action, pending] = useActionState(saveCategoryAction, IDLE_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      <FormAlert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama kategori" htmlFor="category-name" required errors={fieldErrors?.name}>
          <input
            id="category-name"
            name="name"
            required
            maxLength={80}
            placeholder="Contoh: Prestasi"
            className={adminInput}
          />
        </Field>
        <Field label="Slug" htmlFor="category-slug" required errors={fieldErrors?.slug}>
          <SlugInput name="slug" titleName="name" id="category-slug" />
        </Field>
      </div>
      <Field
        label="Deskripsi (opsional)"
        htmlFor="category-description"
        errors={fieldErrors?.description}
      >
        <input id="category-description" name="description" maxLength={500} className={adminInput} />
      </Field>
      <SubmitButton pending={pending} className={adminBtnPrimary}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Tambah kategori
      </SubmitButton>
    </form>
  );
}
