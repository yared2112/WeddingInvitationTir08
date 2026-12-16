"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";

const galleryImages = [
  "Img0.jpg",
  "Img1.jpg",
  "Img2.jpg",
  "Img3.jpg",
  "Img4.jpg",
];

interface PhotoGalleryProps {
  heading: string;
}

export default function PhotoGallery({ heading }: PhotoGalleryProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const showPhoto = (index: number) => {
    setActiveIndex((index + galleryImages.length) % galleryImages.length);
  };

  const activePhoto = `/images/${galleryImages[activeIndex]}`;

  return (
    <section className="relative isolate space-y-5">
      <FloralCorner className="-left-3 -top-5" />
      <FloralCorner className="-bottom-5 -right-3 rotate-180" />
      <h2 className="relative z-10 text-center text-2xl font-bold text-[#2C241E] font-ethiopic">
        {heading}
      </h2>

      <div className="relative z-10 mx-auto w-full max-w-2xl">
        <div
          className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#C59B27]/35 bg-[#E8DCC8] shadow-md sm:rounded-3xl"
          onTouchStart={(event) => {
            touchStartX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const startX = touchStartX.current;
            const endX = event.changedTouches[0]?.clientX;
            if (startX === null || endX === undefined) return;
            const delta = endX - startX;
            if (Math.abs(delta) > 45)
              showPhoto(activeIndex + (delta < 0 ? 1 : -1));
            touchStartX.current = null;
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(activePhoto)}
            aria-label={`Open photo ${activeIndex + 1} of ${galleryImages.length}`}
            className="absolute inset-0 z-0 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white"
          >
            <Image
              src={activePhoto}
              alt={`Couple moment ${activeIndex + 1}`}
              priority={activeIndex === 0}
              className="object-cover transition duration-500 group-hover:scale-[1.02]"
              fill
              sizes="(max-width: 768px) 100vw, 672px"
            />
          </button>
          <button
            type="button"
            onClick={() => showPhoto(activeIndex - 1)}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => showPhoto(activeIndex + 1)}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {activeIndex + 1} / {galleryImages.length}
          </span>
        </div>

        <div
          className="mt-4 flex items-center justify-center gap-2.5"
          aria-label="Choose a photo"
        >
          {galleryImages.map((filename, idx) => (
            <button
              key={filename}
              type="button"
              onClick={() => showPhoto(idx)}
              aria-label={`Show photo ${idx + 1}`}
              aria-current={activeIndex === idx ? "true" : undefined}
              className={`rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E1B32] ${activeIndex === idx ? "h-2.5 w-7 bg-[#9E1B32]" : "h-2.5 w-2.5 bg-[#C59B27]/55 hover:bg-[#9E1B32]/70"}`}
            />
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Close photo"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          <div
            className="relative h-[80vh] w-full max-w-5xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={selectedPhoto}
              alt="Enlarged couple photo"
              className="rounded-xl object-contain shadow-2xl"
              fill
              sizes="100vw"
            />
          </div>
        </div>
      )}
    </section>
  );
}

function FloralCorner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={`pointer-events-none absolute z-0 h-20 w-20 opacity-90 drop-shadow-sm sm:h-24 sm:w-24 ${className}`}
    >
      {/* Eucalyptus sprigs */}
      <g fill="none" stroke="#627b5b" strokeWidth="2" strokeLinecap="round">
        <path d="M12 105Q39 69 87 25M22 97Q32 74 28 54M39 79Q57 76 69 61M57 59Q56 41 47 31M73 42Q90 44 101 33" />
      </g>
      <g fill="#8da083" stroke="#627b5b" strokeWidth="1">
        <ellipse cx="27" cy="57" rx="5" ry="10" transform="rotate(-18 27 57)" />
        <ellipse cx="61" cy="69" rx="5" ry="10" transform="rotate(62 61 69)" />
        <ellipse cx="46" cy="33" rx="5" ry="10" transform="rotate(-32 46 33)" />
        <ellipse cx="96" cy="37" rx="5" ry="10" transform="rotate(58 96 37)" />
      </g>
      {/* Blush peony and garden rose */}
      <g transform="translate(68 82)">
        <circle r="22" fill="#cf7887" />
        <circle cx="-8" cy="-5" r="11" fill="#f0b9c0" />
        <circle cx="7" cy="-8" r="10" fill="#f6d4d2" />
        <circle cx="8" cy="7" r="11" fill="#e49aa5" />
        <circle cx="-7" cy="9" r="9" fill="#f4c5c7" />
        <circle r="4" fill="#ba8445" />
      </g>
      <g transform="translate(98 59) scale(.68)">
        <circle r="20" fill="#e2a0a5" />
        <circle cx="-7" cy="-5" r="10" fill="#fae0d6" />
        <circle cx="7" cy="-4" r="9" fill="#f2c4c1" />
        <circle cx="2" cy="8" r="9" fill="#c97482" />
        <path
          d="M-3 0q8-9 11 0-2 7-8 7-5-2-1-6"
          fill="none"
          stroke="#a95165"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
