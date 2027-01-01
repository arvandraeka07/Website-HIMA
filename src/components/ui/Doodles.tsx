import { cn } from "@/lib/utils";

/** Bintang empat sudut ala stiker kampus. */
export function StarDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-6 w-6", className)} aria-hidden="true">
      <path
        d="M12 1.5c.7 5 3 7.3 10.5 10.5-7.5 3.2-9.8 5.5-10.5 10.5C11.3 17.5 9 15.2 1.5 12 9 8.8 11.3 6.5 12 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Garis coretan lengkung untuk aksen dekoratif. */
export function SquiggleDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 22" fill="none" className={cn("h-5 w-44", className)} aria-hidden="true">
      <path
        d="M4 14c11-11 20-11 31 0s20 11 31 0 20-11 31 0 20 11 31 0 20-11 31 0 12 7 17 2"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Gumpalan organik untuk latar belakang. */
export function BlobDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={cn("h-40 w-40", className)} aria-hidden="true">
      <path
        d="M45.7 12.6c22-11.7 50.3 6.4 74.6 4.8 26-1.7 52.1 10.5 61.4 34.7 9.3 24.1-7.7 49.6-23.9 69.1-15.8 19-27 35.3-48.6 44-22 8.9-52.7 6.3-72.8-12.6C16 132.8 10 101.7 8.9 74.1 7.8 47.8 23.7 24.3 45.7 12.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Lengkung senyum sederhana. */
export function SmileDoodle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={cn("h-10 w-10", className)} aria-hidden="true">
      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="17.5" cy="20" r="2.4" fill="currentColor" />
      <circle cx="30.5" cy="20" r="2.4" fill="currentColor" />
      <path d="M15.5 28.5c2.4 3.5 5.2 5.2 8.5 5.2s6.1-1.7 8.5-5.2" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
