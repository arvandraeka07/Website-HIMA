"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Film, ImageIcon, Plus, RotateCcw, Trash2 } from "lucide-react";
import { IDLE_FORM_STATE } from "@/lib/form";
import { CONTENT_STATUS_LABELS, CONTENT_STATUS_OPTIONS } from "@/lib/constants";
import { allowedStatuses, canEditOwnedContent } from "@/lib/permissions";
import type { ContentStatus, MediaType, RoleName } from "@/types/content";
import { youtubeId } from "@/lib/utils";
import { Field, FormAlert, ImageUploadField, SubmitButton, ConfirmButton } from "@/components/admin/FormParts";
import { adminBtnPrimary, adminInput } from "@/components/admin/ui";
import {
  hardDeleteGalleryItemAction,
  restoreGalleryItemAction,
  saveGalleryItemAction,
  softDeleteGalleryItemAction,
} from "./actions";

interface ItemRow {
  id: string;
  media_type: MediaType;
  caption: string | null;
  alt_text: string | null;
  media_url: string | null;
  youtube_url: string | null;
  sort_order: number;
  publish_status: ContentStatus;
  created_by: string | null;
  deleted_at: string | null;
}

interface GalleryItemsManagerProps {
  albumId: string;
  role: RoleName;
  profileId: string;
  items: ItemRow[];
}

export function GalleryItemsManager({ albumId, role, profileId, items }: GalleryItemsManagerProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(saveGalleryItemAction, IDLE_FORM_STATE);
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [imageUrl, setImageUrl] = useState("");
  const [formKey, setFormKey] = useState(0);
  const statuses = allowedStatuses(role);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const isSuper = role === "super_admin";
  const canRestore = role === "admin" || role === "super_admin";

  useEffect(() => {
    if (state.status !== "success") return;
    formRef.current?.reset();
    router.refresh();
  }, [state, router]);

  function handleReset() {
    setImageUrl("");
    setMediaType("image");
    setFormKey((value) => value + 1);
  }

  return (
    <div className="space-y-8">
      {/* Tambah media */}
      <section className="rounded-2xl border-2 border-ink/10 bg-paper">
        <div className="border-b-2 border-dashed border-line px-5 py-4">
          <h2 className="font-display text-xl leading-none text-ink">Tambah media</h2>
          <p className="mt-1.5 text-sm text-muted">
            Unggah gambar (dikompresi otomatis) atau sematkan video YouTube.
          </p>
        </div>
        <form ref={formRef} action={action} onReset={handleReset} className="space-y-5 p-5" noValidate>
          <input type="hidden" name="album_id" value={albumId} />
          <FormAlert state={state} />

          <fieldset>
            <legend className="mb-2 block eyebrow text-muted">
              Jenis media
            </legend>
            <div className="flex gap-2">
              {(["image", "youtube"] as const).map((type) => (
                <label
                  key={type}
                  className={[
                    "inline-flex cursor-pointer items-center gap-2 border px-4 py-2.5 text-sm font-semibold transition-colors",
                    mediaType === type
                      ? "rounded-full border-2 border-ink bg-forest text-cream"
                      : "border-ink/10 bg-paper text-forest hover:border-forest hover:bg-forest-soft",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="media_type"
                    value={type}
                    checked={mediaType === type}
                    onChange={() => setMediaType(type)}
                    className="sr-only"
                  />
                  {type === "image" ? (
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Film className="h-4 w-4" aria-hidden="true" />
                  )}
                  {type === "image" ? "Gambar" : "YouTube"}
                </label>
              ))}
            </div>
          </fieldset>

          {mediaType === "image" ? (
            <div key={`img-${formKey}`}>
              <ImageUploadField
                name="media_url"
                defaultValue={imageUrl}
                folder="galeri"
                id="gallery-item-image"
                label="Gambar"
                required
                errors={fieldErrors?.media_url}
              />
              <Field
                label="Teks alternatif (alt)"
                htmlFor="alt_text"
                required
                hint="Deskripsi singkat isi gambar untuk pembaca layar. Wajib untuk aksesibilitas."
                errors={fieldErrors?.alt_text}
                className="mt-4"
              >
                <input
                  id="alt_text"
                  name="alt_text"
                  maxLength={200}
                  required
                  placeholder="Contoh: Peserta LDKM berfoto bersama di lapangan kampus"
                  className={adminInput}
                />
              </Field>
            </div>
          ) : (
            <Field
              label="URL YouTube"
              htmlFor="youtube_url"
              required
              hint="Contoh: https://www.youtube.com/watch?v=xxxxxxxxxxx atau https://youtu.be/xxxxxxxxxxx"
              errors={fieldErrors?.youtube_url}
            >
              <input
                id="youtube_url"
                name="youtube_url"
                type="url"
                placeholder="https://www.youtube.com/watch?v=…"
                className={adminInput}
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Keterangan (opsional)" htmlFor="caption" errors={fieldErrors?.caption}>
              <input
                id="caption"
                name="caption"
                maxLength={300}
                placeholder="Keterangan singkat media"
                className={adminInput}
              />
            </Field>
            <Field label="Urutan" htmlFor="sort_order" errors={fieldErrors?.sort_order}>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                defaultValue={items.length + 1}
                className={adminInput}
              />
            </Field>
          </div>

          <Field label="Status publikasi" htmlFor="item_status" errors={fieldErrors?.publish_status}>
            <select
              id="item_status"
              name="publish_status"
              defaultValue={statuses[0]}
              className={`${adminInput} sm:max-w-xs`}
            >
              {statuses
                .filter((status) => CONTENT_STATUS_OPTIONS.includes(status))
                .map((status) => (
                  <option key={status} value={status}>
                    {CONTENT_STATUS_LABELS[status]}
                  </option>
                ))}
            </select>
          </Field>

          <SubmitButton pending={pending} className={adminBtnPrimary}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah media
          </SubmitButton>
        </form>
      </section>

      {/* Daftar media */}
      <section className="rounded-2xl border-2 border-ink/10 bg-paper">
        <div className="border-b-2 border-dashed border-line px-5 py-4">
          <h2 className="font-display text-xl leading-none text-ink">Media pada album</h2>
          <p className="mt-1.5 text-sm text-muted">{items.length} media terdaftar.</p>
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">
            Album ini belum memiliki media. Tambahkan media melalui formulir di atas.
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => {
              const editable =
                item.deleted_at === null &&
                canEditOwnedContent(role, item.publish_status, item.created_by === profileId);
              return (
                <li key={item.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
                  <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-ink/10 bg-mist">
                    {item.media_type === "image" && item.media_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.media_url} alt={item.alt_text ?? ""} className="h-full w-full object-cover" />
                    ) : youtubeId(item.youtube_url) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`https://i.ytimg.com/vi/${youtubeId(item.youtube_url)}/default.jpg`}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-muted">—</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-2xl border-2 border-ink/10 px-2 py-0.5 eyebrow text-muted">
                        {item.media_type === "image" ? "Gambar" : "YouTube"}
                      </span>
                      <span
                        className={[
                          "border px-2 py-0.5 eyebrow",
                          item.publish_status === "published"
                            ? "border-success/25 bg-success-soft text-success"
                            : "border-ink/10 bg-mist text-muted",
                        ].join(" ")}
                      >
                        {CONTENT_STATUS_LABELS[item.publish_status]}
                      </span>
                      <span className="font-mono text-[10px] text-muted">Urutan {item.sort_order}</span>
                      {item.deleted_at ? (
                        <span className="rounded-full border-2 border-danger/25 bg-danger-soft px-2.5 py-0.5 font-mono text-[10px] uppercase text-danger">
                          Terhapus
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-ink">{item.caption ?? item.alt_text ?? "Tanpa keterangan"}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.deleted_at === null ? (
                        editable ? (
                          <ConfirmButton
                            action={softDeleteGalleryItemAction}
                            hiddenFields={{ id: item.id }}
                            label="Hapus"
                            confirmText="Hapus media ini dari album? Media akan dipindahkan ke arsip."
                            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:border-danger"
                            icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                          />
                        ) : null
                      ) : (
                        <>
                          {canRestore ? (
                            <ConfirmButton
                              action={restoreGalleryItemAction}
                              hiddenFields={{ id: item.id }}
                              label="Pulihkan"
                              confirmText="Pulihkan media ini?"
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/10 px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink"
                              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                          {isSuper ? (
                            <ConfirmButton
                              action={hardDeleteGalleryItemAction}
                              hiddenFields={{ id: item.id }}
                              label="Hapus permanen"
                              confirmText="Hapus PERMANEN media ini? Tindakan ini tidak dapat dibatalkan."
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-danger/30 px-2.5 py-1.5 text-xs font-semibold text-danger transition-colors hover:bg-danger hover:text-white"
                              icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            />
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
