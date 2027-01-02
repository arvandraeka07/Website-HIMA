"use client";

import { useState } from "react";
import Image from "next/image";
import { RotateCw, UserRound } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

export interface LanyardPosition {
  id: string;
  title: string;
  members: Array<{
    id: string;
    full_name: string;
    photo_url: string | null;
    responsibility: string | null;
  }>;
}

interface LanyardCardProps {
  position: LanyardPosition;
  groupTitle: string;
  periodLabel: string;
  emphasis?: boolean;
}

export function LanyardCard({ position, groupTitle, periodLabel, emphasis = false }: LanyardCardProps) {
  const [flipped, setFlipped] = useState(false);
  const members = position.members;
  const member = members[0];
  const isEmpty = members.length === 0;
  const isMulti = members.length > 1;
  const memberNames = members.map((item) => item.full_name).join(", ");

  return (
    <div className="lanyard-scene">
      {/* Tali lanyard: tetap di tempat saat kartu dibalik */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <span className="h-5 w-9 rounded-t-md border-2 border-b-0 border-ink/80 bg-forest" />
        <span className="h-4 w-1.5 bg-forest" />
        <span className="-mb-1 h-2.5 w-8 rounded-full border border-line bg-mist" />
      </div>

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={
          isEmpty
            ? `Kartu ID ${position.title}, jabatan belum terisi. Klik untuk membalik kartu.`
            : `Kartu ID ${position.title}, ${memberNames}. Klik untuk membalik kartu.`
        }
        className="lanyard-inner group block h-[21rem] w-full cursor-pointer text-left focus-visible:outline-offset-4 sm:h-[22rem]"
        data-flipped={flipped}
      >
        {/* Sisi depan */}
        <span
          className={cn(
            "lanyard-face flex h-full w-full flex-col rounded-[1.1rem] border-2 p-5 shadow-[0_14px_26px_-18px_rgba(31,42,34,0.55)]",
            isEmpty
              ? "border-dashed border-ink/25 bg-mist"
              : "border-ink bg-paper",
          )}
        >
          <span className="mx-auto block h-2.5 w-11 rounded-full border border-line bg-mist" aria-hidden="true" />
          <span className="mt-4 block min-h-[2.5rem] text-[12px] font-bold uppercase leading-snug tracking-[0.04em] text-forest">
            {position.title}
          </span>

          {isEmpty ? (
            <>
              <span className="flex flex-1 items-center justify-center py-3">
                <span
                  className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-dashed border-ink/30 bg-paper/70 text-forest/70 sm:h-28 sm:w-28"
                  aria-hidden="true"
                >
                  <UserRound className="h-10 w-10" strokeWidth={1.6} />
                </span>
              </span>
              <span className="block">
                <span className="block font-display text-[1.3rem] leading-tight text-ink/70">
                  Menunggu pengurus
                </span>
              </span>
            </>
          ) : isMulti ? (
            <>
              <span className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {members.map((item) =>
                  item.photo_url ? (
                    <Image
                      key={item.id}
                      src={item.photo_url}
                      alt={`Foto ${item.full_name}`}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-2xl border-2 border-ink object-cover"
                    />
                  ) : (
                    <span
                      key={item.id}
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-sun font-display text-lg text-ink"
                      aria-hidden="true"
                    >
                      {getInitials(item.full_name)}
                    </span>
                  ),
                )}
              </span>
              <span className="mt-4 block flex-1 space-y-1.5">
                {members.map((item) => (
                  <span
                    key={item.id}
                    className="flex items-start gap-2 text-[13px] font-bold leading-snug text-ink"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
                      aria-hidden="true"
                    />
                    <span className="min-w-0">{item.full_name}</span>
                  </span>
                ))}
              </span>
            </>
          ) : (
            <>
              <span className="flex flex-1 items-center justify-center py-3">
                {member.photo_url ? (
                  <Image
                    src={member.photo_url}
                    alt={`Foto ${member.full_name}`}
                    width={emphasis ? 128 : 112}
                    height={emphasis ? 128 : 112}
                    className={cn(
                      "shrink-0 rounded-2xl border border-line object-cover",
                      emphasis ? "h-28 w-28 sm:h-32 sm:w-32" : "h-24 w-24 sm:h-28 sm:w-28",
                    )}
                  />
                ) : (
                  <span
                    className={cn(
                      "flex shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-sun font-display text-ink",
                      emphasis ? "h-28 w-28 text-4xl sm:h-32 sm:w-32" : "h-24 w-24 text-3xl sm:h-28 sm:w-28",
                    )}
                    aria-hidden="true"
                  >
                    {getInitials(member.full_name)}
                  </span>
                )}
              </span>
              <span className="block">
                <span
                  className={cn(
                    "block font-display leading-[1.1] text-ink",
                    emphasis ? "text-[1.55rem] sm:text-[1.7rem]" : "text-[1.35rem]",
                  )}
                >
                  {member.full_name}
                </span>
              </span>
            </>
          )}

          <span className="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-line pt-3 text-[11px] font-semibold text-muted">
            <span>Periode {periodLabel}</span>
            <span className="inline-flex items-center gap-1.5 text-forest">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Balik kartu
            </span>
          </span>
        </span>

        {/* Sisi belakang */}
        <span className="lanyard-face lanyard-back flex h-full w-full flex-col justify-between rounded-[1.1rem] border-2 border-ink bg-forest p-5 text-cream">
          <span className="block">
            <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-cream/75">
              Kartu Pengurus HIMA
            </span>
            <span className="mt-2 block font-display text-[1.45rem] leading-[1.12] text-cream">
              {position.title}
            </span>
          </span>

          <span className="block space-y-3 border-t border-cream/20 pt-4 text-sm">
            <span className="block">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-cream/75">
                Kelompok
              </span>
              <span className="mt-0.5 block font-semibold text-cream">{groupTitle}</span>
            </span>
            <span className="block">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-cream/75">
                Periode
              </span>
              <span className="mt-0.5 block font-semibold text-cream">{periodLabel}</span>
            </span>
            <span className="block">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-cream/75">
                Status
              </span>
              <span className="mt-0.5 inline-flex items-center gap-2 font-semibold text-cream">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    isEmpty ? "bg-sun" : "bg-sun ring-2 ring-sun/30",
                  )}
                  aria-hidden="true"
                />
                {isEmpty ? "Menunggu pengurus" : isMulti ? `${members.length} pengurus` : "Jabatan terisi"}
              </span>
            </span>
          </span>

          <span className="block border-t border-cream/20 pt-3 text-xs leading-relaxed text-cream/80">
            {isEmpty
              ? "Jabatan ini belum terisi. Pengurus yang ditetapkan akan diumumkan kemudian."
              : "NIM pengurus tidak ditampilkan untuk menjaga privasi."}
          </span>
        </span>
      </button>
    </div>
  );
}
