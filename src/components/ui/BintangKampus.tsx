import { cn } from "@/lib/utils";

/**
 * Maskot "Bintang Kampus": bintang-matahari empat sudut dari ide matahari pada lambang HIMA.
 * Elemen signature — dipakai hemat (empty state, 404, footer, kartu lambang hero).
 */
export function BintangKampus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" fill="none" className={cn("h-14 w-14", className)} aria-hidden="true">
      <path
        d="M48 7c3.6 24.5 15.5 37 40 41-24.5 4-36.4 16.5-40 41-3.6-24.5-15.5-37-40-41 24.5-4 36.4-16.5 40-41Z"
        fill="var(--color-sun)"
        stroke="var(--color-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <ellipse cx="33" cy="55" rx="4.2" ry="2.6" fill="var(--color-clay)" opacity="0.75" />
      <ellipse cx="63" cy="55" rx="4.2" ry="2.6" fill="var(--color-clay)" opacity="0.75" />
      <circle cx="39" cy="45" r="3.1" fill="var(--color-ink)" />
      <circle cx="57" cy="45" r="3.1" fill="var(--color-ink)" />
      <path
        d="M40.5 55.5c2 3.1 4.5 4.6 7.5 4.6s5.5-1.5 7.5-4.6"
        stroke="var(--color-ink)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
