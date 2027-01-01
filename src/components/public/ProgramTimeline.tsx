"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ActivityStatusBadge } from "@/components/ui/Badge";
import type { PublicProgram } from "@/lib/queries/public";
import { cn, formatDateRange } from "@/lib/utils";

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

interface MonthGroup {
  label: string;
  month: string | null;
  items: PublicProgram[];
}

function groupByMonth(programs: PublicProgram[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const program of programs) {
    const label = program.schedule_label ?? "Jadwal menyusul";
    const month = MONTHS.find((name) => label.toLowerCase().includes(name.toLowerCase())) ?? null;
    const existing = groups.find((group) => group.label === label);
    if (existing) existing.items.push(program);
    else groups.push({ label, month, items: [program] });
  }
  return groups;
}

function ProgramItem({ program }: { program: PublicProgram }) {
  const [open, setOpen] = useState(false);
  const panelId = `program-detail-${program.id}`;
  const hasDescription = Boolean(program.description?.trim());

  return (
    <li className="calendar-sheet overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-7 sm:py-5"
      >
        <span className="min-w-0">
          <span className="block font-display text-[1.45rem] leading-tight text-ink sm:text-[1.75rem]">
            {program.title}
          </span>
          {program.start_date ? (
            <span className="mt-1 block text-xs font-semibold text-muted">
              {formatDateRange(program.start_date, program.end_date)}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <span className="hidden sm:inline-flex">
            <ActivityStatusBadge status={program.program_status} />
          </span>
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border border-line bg-mist text-forest transition-transform duration-200",
              open && "rotate-180 bg-sun text-ink",
            )}
            aria-hidden="true"
          >
            <ChevronDown className="h-5 w-5" />
          </span>
        </span>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="border-t border-dashed border-line px-5 pb-5 pt-4 sm:px-7 sm:pb-6"
      >
        <div className="mb-3 sm:hidden">
          <ActivityStatusBadge status={program.program_status} />
        </div>
        {hasDescription ? (
          <p className="max-w-3xl whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
            {program.description}
          </p>
        ) : (
          <>
            <p className="font-display text-lg leading-snug text-ink">Detail menyusul.</p>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
              Tujuan, sasaran, dan penanggung jawab program akan diumumkan pengurus.
            </p>
          </>
        )}
        {program.start_date && program.end_date ? (
          <p className="mt-3 text-xs font-semibold text-muted">
            Jadwal: {formatDateRange(program.start_date, program.end_date)}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export function ProgramTimeline({ programs }: { programs: PublicProgram[] }) {
  const groups = groupByMonth(programs);
  const statuses = Array.from(new Set(programs.map((program) => program.program_status)));
  const activeMonths = new Set(groups.map((group) => group.month).filter(Boolean));

  return (
    <div>
      {/* Kalender 2027: bulan yang punya agenda ditandai */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-xl leading-none text-ink">Kalender 2027</h2>
          <p className="text-xs font-semibold text-muted">Bulan bertanda kuning punya agenda.</p>
        </div>
        <ol className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
          {MONTHS.map((month) => {
            const active = activeMonths.has(month);
            return (
              <li
                key={month}
                className={cn(
                  "flex flex-col items-center justify-between gap-2 rounded-lg border px-1 py-2.5 text-center",
                  active
                    ? "border-forest/30 bg-sun-soft"
                    : "border-line bg-paper",
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-bold leading-none",
                    active ? "text-ink" : "text-muted",
                  )}
                >
                  {month.slice(0, 3)}
                </span>
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    active ? "bg-sun ring-1 ring-forest/40" : "bg-line",
                  )}
                  aria-hidden="true"
                />
                <span className="sr-only">
                  {active ? `${month}: ada agenda` : `${month}: belum ada agenda`}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Legenda status — ditampilkan sekali */}
      <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
        <span className="font-semibold text-ink">Status program:</span>
        {statuses.map((status) => (
          <ActivityStatusBadge key={status} status={status} />
        ))}
      </div>

      <p className="mt-3 text-sm text-muted">
        Klik program untuk melihat detailnya.
      </p>

      <ol className="mt-7 space-y-9 border-l-2 border-forest/15 pl-5 sm:pl-8">
        {groups.map((group) => (
          <li key={group.label} className="relative">
            <span
              className="absolute -left-5 top-2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-forest bg-sun sm:-left-8"
              aria-hidden="true"
            />
            <h2 className="font-display text-2xl leading-none text-forest sm:text-[1.85rem]">
              {group.label}
            </h2>
            <ul className="mt-5 space-y-4">
              {group.items.map((program) => (
                <ProgramItem key={program.id} program={program} />
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
