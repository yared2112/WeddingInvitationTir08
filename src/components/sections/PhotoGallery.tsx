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
    <section className="space-y-5">
      <h2 className="text-center text-2xl font-bold text-[#2C241E] font-ethiopic">
        {heading}
      </h2>

      <div className="grid grid-cols-2 gap-3">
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
