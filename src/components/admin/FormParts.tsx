"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Trash2, UploadCloud } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { buildMediaPath, isAllowedImageType, MAX_IMAGE_SIZE_MB, MEDIA_BUCKET } from "@/lib/storage";
import { cn, slugify } from "@/lib/utils";
import type { FormState } from "@/lib/form";
import { adminInput, adminLabel } from "./ui";

export function FormAlert({ state }: { state: FormState }) {
  if (state.status === "idle") return null;
  const ok = state.status === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-sm leading-relaxed",
        ok
          ? "border-success/30 bg-success-soft text-success"
          : "border-danger/25 bg-danger-soft text-danger",
      )}
    >
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{state.message}</span>
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  required,
  errors,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  errors?: string[];
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={adminLabel}>
        {label}
        {required ? <span className="ml-1 text-danger">*</span> : null}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      {errors?.length ? <p className="mt-1.5 text-xs text-danger">{errors[0]}</p> : null}
    </div>
  );
}

/** Tombol submit yang mengikuti status pending useActionState. */
export function SubmitButton({
  pending,
  children,
  className,
  pendingText = "Menyimpan…",
}: {
  pending: boolean;
  children: ReactNode;
  className: string;
  pendingText?: string;
}) {
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {pending ? pendingText : children}
    </button>
  );
}

/** Input slug otomatis dari judul (bisa diedit manual). */
export function SlugInput({
  name,
  titleName,
  defaultValue = "",
  id = "slug",
}: {
  name: string;
  titleName: string;
  defaultValue?: string;
  id?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [touched, setTouched] = useState(Boolean(defaultValue));

  return (
    <div className="flex">
      <span className="hidden items-center rounded-l-xl border-2 border-r-0 border-ink/15 bg-forest-soft px-3 font-mono text-[11px] text-forest sm:inline-flex">
        /
      </span>
      <input
        id={id}
        name={name}
        value={value}
        onChange={(event) => {
          setTouched(true);
          setValue(slugify(event.target.value));
        }}
        onFocus={(event) => {
          if (!touched) {
            const form = event.currentTarget.form;
            if (form) {
              const titleInput = form.elements.namedItem(titleName) as HTMLInputElement | null;
              if (titleInput?.value) setValue(slugify(titleInput.value));
            }
          }
        }}
        placeholder="slug-otomatis"
        className={adminInput}
        required
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
      />
    </div>
  );
}

/** Unggah satu gambar ke bucket `media` lewat klien browser (dikompresi di sisi klien). */
export function ImageUploadField({
  name,
  defaultValue = "",
  folder,
  id = "image-upload",
  label = "Gambar",
  hint,
  required = false,
  errors,
}: {
  name: string;
  defaultValue?: string;
  folder: string;
  id?: string;
  label?: string;
  hint?: string;
  required?: boolean;
  errors?: string[];
}) {
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function handleFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!isAllowedImageType(file.type)) {
      setError("Format gambar harus JPG, PNG, WebP, AVIF, atau GIF.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran gambar maksimal ${MAX_IMAGE_SIZE_MB} MB sebelum dikompresi.`);
      return;
    }
    setBusy(true);
    try {
      const isGif = file.type === "image/gif";
      let compressed = file;
      if (!isGif) {
        // Pustaka kompresi dimuat saat benar-benar dibutuhkan agar dashboard ringan.
        const { default: imageCompression } = await import("browser-image-compression");
        compressed = await imageCompression(file, {
          maxSizeMB: 0.9,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: file.type === "image/png" ? "image/png" : "image/jpeg",
        });
      }
      const blob =
        file.type === "image/png"
          ? compressed
          : new File([compressed], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
      const finalFile = new File([blob], file.name, { type: blob.type || file.type });
      const supabase = createSupabaseBrowserClient();
      const path = buildMediaPath(folder, finalFile);
      const { error: uploadError } = await supabase.storage
        .from(MEDIA_BUCKET)
        .upload(path, finalFile, { cacheControl: "31536000", upsert: false, contentType: finalFile.type });
      if (uploadError) throw new Error(uploadError.message);
      const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
      setUrl(data.publicUrl);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(URL.createObjectURL(finalFile));
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setBusy(false);
    }
  }

  const shown = preview ?? url;

  return (
    <div>
      <span className={adminLabel}>
        {label}
        {required ? <span className="ml-1 text-danger">*</span> : null}
      </span>
      <input type="hidden" name={name} value={url} />
      {shown ? (
        <div className="mb-3 flex items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shown}
            alt="Pratinjau gambar"
            className="h-32 w-48 rounded-2xl border-2 border-ink/10 bg-mist object-cover"
          />
          <button
            type="button"
            onClick={() => {
              setUrl("");
              setPreview(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-danger/25 px-3 py-2 text-xs font-bold text-danger transition-colors hover:bg-danger hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Hapus gambar
          </button>
        </div>
      ) : null}
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-forest/25 bg-forest-soft/50 px-4 py-3 text-sm text-muted transition-colors hover:border-forest hover:bg-forest-soft",
          busy && "pointer-events-none opacity-60",
        )}
      >
        {busy ? (
          <Loader2 className="h-5 w-5 animate-spin text-gold-deep" aria-hidden="true" />
        ) : (
          <UploadCloud className="h-5 w-5 text-gold-deep" aria-hidden="true" />
        )}
        <span>
          {busy
            ? "Mengompres & mengunggah…"
            : url
              ? "Ganti gambar (opsional)"
              : "Pilih gambar untuk diunggah"}
          <span className="mt-0.5 block text-xs text-muted/80">
            JPG/PNG/WebP · kompresi otomatis · maks {MAX_IMAGE_SIZE_MB} MB
          </span>
        </span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
      </label>
      {error || errors?.length ? (
        <p className="mt-2 text-xs text-danger">{error ?? errors?.[0]}</p>
      ) : null}
      {hint ? <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

/** Tombol konfirmasi untuk aksi destruktif (hapus / arsipkan). */
export function ConfirmButton({
  action,
  hiddenFields,
  label,
  confirmText,
  className,
  icon,
  pendingText = "Memproses…",
}: {
  action: (formData: FormData) => Promise<void | { error?: string }>;
  hiddenFields: Record<string, string>;
  label: string;
  confirmText: string;
  className: string;
  icon?: ReactNode;
  pendingText?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        if (!window.confirm(confirmText)) return;
        startTransition(async () => {
          const result = await action(formData);
          if (result && "error" in result && result.error) {
            window.alert(result.error);
          }
          router.refresh();
        });
      }}
    >
      {Object.entries(hiddenFields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <button type="submit" disabled={pending} className={className}>
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : icon}
        {pending ? pendingText : label}
      </button>
    </form>
  );
}

