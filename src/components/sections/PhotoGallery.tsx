"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";

const galleryImages = [
  "Img2.jpg",
  "Img1.jpg",
  "Img4.jpg",
  "Img3.jpg",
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
    <section className="gallery-section relative left-1/2 isolate w-screen max-w-5xl -translate-x-1/2 space-y-5">
      <div className="bg-[#fffaf0] px-5 py-6 text-center sm:py-8">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold leading-tight text-[#342018] font-ethiopic sm:text-4xl">
          {heading}
        </h2>
      </div>

      <div className="mx-auto w-full">
        <div
          role="region"
          aria-label={heading}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") showPhoto(activeIndex - 1);
            if (event.key === "ArrowRight") showPhoto(activeIndex + 1);
          }}
          className="group relative aspect-[4/3] overflow-hidden bg-[#e9e2d7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32] sm:aspect-[3/2]"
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
              className="object-cover object-center saturate-[.88] contrast-[.97] brightness-[1.02]"
              fill
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
          </button>
          <button
            type="button"
            onClick={() => showPhoto(activeIndex - 1)}
            aria-label={activeIndex === 0 ? "Previous photo, last photo" : "Previous photo"}
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-5 sm:h-12 sm:w-12"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => showPhoto(activeIndex + 1)}
            aria-label={activeIndex === galleryImages.length - 1 ? "Next photo, first photo" : "Next photo"}
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-5 sm:h-12 sm:w-12"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2" role="group" aria-label="Choose a photo">
          <span className="sr-only" role="status" aria-live="polite">
            Photo {activeIndex + 1} of {galleryImages.length}
          </span>
          {galleryImages.map((filename, idx) => (
            <button
              key={filename}
              type="button"
              onClick={() => showPhoto(idx)}
              aria-label={`Show photo ${idx + 1}`}
              aria-current={activeIndex === idx ? "true" : undefined}
              className={`rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E1B32] ${activeIndex === idx ? "h-1.5 w-5 bg-[#765e51]" : "h-1.5 w-1.5 bg-[#9a8c79]/55 hover:bg-[#765e51]"}`}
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

