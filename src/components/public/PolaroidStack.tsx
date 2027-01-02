"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { RotateCw } from "lucide-react";

const STACK_POSITIONS = [
  { x: 0, y: 0, scale: 1, tilt: "-2deg", z: 40 },
  { x: 26, y: 14, scale: 0.95, tilt: "5deg", z: 30 },
  { x: -28, y: 22, scale: 0.9, tilt: "-6deg", z: 20 },
  { x: 10, y: 30, scale: 0.86, tilt: "3deg", z: 10 },
] as const;

const CARD_COUNT = STACK_POSITIONS.length;

const CARD_LABELS = [
  "Lambang Resmi HIMA",
  "Sejak 18 Oktober 2020",
  "Organisasi tingkat jurusan, menaungi enam HMP",
  "Empat program kerja tahun 2027",
];

function PolaroidBody({ index }: { index: number }) {
  if (index === 0) {
    return (
      <span className="flex h-[200px] w-full items-center justify-center overflow-hidden rounded-[2px] bg-sun-soft">
        <Image
          src="/images/logo-hima.png"
          alt="Lambang resmi HIMA ITB AAS Indonesia"
          width={200}
          height={200}
          priority
          className="h-36 w-36 object-contain"
        />
      </span>
    );
  }

  if (index === 1) {
    return (
      <span className="flex h-[200px] w-full flex-col justify-between overflow-hidden rounded-[2px] bg-forest p-5 text-cream">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-cream/85">
          Sejak
        </span>
        <span className="block font-display text-[2.6rem] leading-[0.95] text-cream">
          18 Okt
          <br />
          2020
        </span>
        <span className="block text-xs font-medium leading-snug text-cream/85">
          Didirikan dan disahkan di Sukoharjo.
        </span>
      </span>
    );
  }

  if (index === 2) {
    return (
      <span className="flex h-[200px] w-full flex-col justify-between overflow-hidden rounded-[2px] bg-sun p-5 text-ink">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink/75">
          Kedudukan
        </span>
        <span className="block font-display text-[2.1rem] leading-[0.98] text-ink">
          Tingkat
          <br />
          jurusan
        </span>
        <span className="block text-xs font-semibold leading-snug text-ink/80">
          Bekerja sama dengan BEM dan menaungi enam HMP.
        </span>
      </span>
    );
  }

  return (
    <span className="flex h-[200px] w-full flex-col justify-between overflow-hidden rounded-[2px] bg-forest-soft p-5 text-ink">
      <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-forest">
        Agenda 2027
      </span>
      <span className="block font-display text-[1.55rem] leading-[1.08] text-ink">
        Bazar, OPREC, Pemilu, LDKM &amp; Makrab.
      </span>
      <span className="block text-xs font-semibold leading-snug text-muted">
        Empat program kerja dalam lampiran AD/ART.
      </span>
    </span>
  );
}

export function PolaroidStack() {
  const [front, setFront] = useState(0);

  const next = () => setFront((current) => (current + 1) % CARD_COUNT);

  return (
    <div className="mx-auto w-full max-w-[320px] select-none sm:max-w-[340px]">
      <div className="relative h-[322px] sm:h-[336px]">
        {STACK_POSITIONS.map((_, index) => {
          const stackIndex = (index - front + CARD_COUNT) % CARD_COUNT;
          const stack = STACK_POSITIONS[stackIndex];
          const isFront = stackIndex === 0;
          const style = {
            "--tilt": stack.tilt,
            zIndex: stack.z,
            transform: `translate(calc(-50% + ${stack.x}px), ${stack.y}px) scale(${stack.scale})`,
          } as CSSProperties;

          if (isFront) {
            return (
              <button
                key={index}
                type="button"
                onClick={next}
                aria-label={`Polaroid depan: ${CARD_LABELS[index]}. Klik atau tekan Enter untuk mengganti polaroid.`}
                className="polaroid absolute left-1/2 top-2 block w-[236px] cursor-pointer rounded-[4px] text-left focus-visible:outline-offset-4 sm:w-[252px]"
                style={style}
              >
                <PolaroidBody index={index} />
                <span className="mt-2.5 block text-center font-display text-[15px] leading-none text-ink">
                  {CARD_LABELS[index]}
                </span>
              </button>
            );
          }

          return (
            <div
              key={index}
              aria-hidden="true"
              className="polaroid pointer-events-none absolute left-1/2 top-2 w-[236px] rounded-[4px] sm:w-[252px]"
              style={style}
            >
              <PolaroidBody index={index} />
              <span className="mt-2.5 block text-center font-display text-[15px] leading-none text-ink">
                {CARD_LABELS[index]}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-muted">
        <RotateCw className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
        Klik polaroid buat ganti
      </p>
      <p className="sr-only" aria-live="polite">
        Polaroid depan: {CARD_LABELS[front]}
      </p>
    </div>
  );
}
