"use client";

import { useState } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface PhotoGalleryProps {
  heading: string;
}

export default function PhotoGallery({ heading }: PhotoGalleryProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  return (
    <section className="relative isolate space-y-5">
      <FloralCorner className="-left-3 -top-5" />
      <FloralCorner className="-bottom-5 -right-3 rotate-180" />
      <h2 className="relative z-10 text-center text-2xl font-bold text-[#2C241E] font-ethiopic">
        {heading}
      </h2>

      <div className="relative z-10 grid grid-cols-2 gap-3">
        {WEDDING_CONFIG.galleryImages.map((src, idx) => (
          <button
            key={src}
            type="button"
            onClick={() => setSelectedPhoto(src)}
            className="group relative aspect-3/4 overflow-hidden rounded-2xl border border-[#C59B27]/30 bg-[#E8DCC8] shadow-sm focus:outline-none"
          >
            <Image
              src={src}
              alt={`Couple moment ${idx + 1}`}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </button>
        ))}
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
          <Image
            src={selectedPhoto}
            alt="Enlarged couple photo"
            className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-2xl"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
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
        <path d="M-3 0q8-9 11 0-2 7-8 7-5-2-1-6" fill="none" stroke="#a95165" strokeWidth="2" />
      </g>
    </svg>
  );
}
