import { cn } from "@/lib/utils";

/** Bintang empat sudut — hanya untuk shell autentikasi admin. */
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
