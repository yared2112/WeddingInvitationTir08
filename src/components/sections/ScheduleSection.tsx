"use client";

import { useState } from "react";
import { Clock, ExternalLink, MapPin } from "lucide-react";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface ScheduleSectionProps {
  lang: Lang;
  heading: string;
}

export default function ScheduleSection({ lang, heading }: ScheduleSectionProps) {
  const [openMapId, setOpenMapId] = useState<string | null>(null);

  return (
    <section className="space-y-6">
      <h2 className="text-center text-2xl font-bold text-[#2B2118] font-ethiopic">
        {heading}
      </h2>

      <div className="relative mx-auto max-w-lg space-y-10 before:absolute before:bottom-4 before:left-[0.45rem] before:top-2 before:w-px before:bg-[#c59b27]/55">
        {WEDDING_CONFIG.events.map((event) => {
          const time = lang === "am" ? event.time_am : event.time_en;
          const title = lang === "am" ? event.title_am : event.title_en;
          const venue = lang === "am" ? event.venue_am : event.venue_en;
          const address = lang === "am" ? event.address_am : event.address_en;
          const mapId = `event-map-${event.id}`;
          const mapOpen = openMapId === event.id;

          return (
            <article key={event.id} className="relative pl-8">
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 h-3.5 w-3.5 rotate-45 border border-[#c59b27] bg-[#fffdf8]"
              />
              <div className="space-y-3">
                <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-[.04em] text-[#7b2434] font-ethiopic">
                  <Clock className="h-4 w-4 shrink-0 text-[#c59b27]" strokeWidth={1.4} aria-hidden="true" />
                  <time dateTime={event.start_iso}>{time}</time>
                </p>
                <h3 className="text-xl font-semibold leading-relaxed text-[#2B2118] font-ethiopic sm:text-2xl">
                  {title}
                </h3>
                <div className="flex items-start gap-2 text-sm leading-[1.8] text-[#6B5B4E] font-ethiopic">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#c59b27]" strokeWidth={1.4} aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#2B2118]">{venue}</p>
                    <p className="mt-0.5 text-xs sm:text-sm">{address}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm">
                  <a
                    href={event.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#76551f] underline decoration-[#b9914c]/60 underline-offset-4 hover:text-[#7b2434] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e1b32]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === "am" ? "መንገድ ይመልከቱ" : "Directions"}
                  </a>
                  <button
                    type="button"
                    aria-expanded={mapOpen}
                    aria-controls={mapId}
                    onClick={() => setOpenMapId(mapOpen ? null : event.id)}
                    className="font-medium text-[#6B5B4E] underline decoration-[#9a7137]/40 underline-offset-4 hover:text-[#7b2434] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9e1b32]"
                  >
                    {mapOpen
                      ? lang === "am"
                        ? "ካርታውን ደብቅ"
                        : "Hide map"
                      : lang === "am"
                        ? "ካርታውን አሳይ"
                        : "View map"}
                  </button>
                </div>
                {mapOpen && (
                  <div id={mapId} className="overflow-hidden rounded-lg border border-[#d6bd8a]/60">
                    <iframe
                      title={`${venue} map`}
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(`${venue}, ${address}, Addis Ababa, Ethiopia`)}&output=embed`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-48 w-full border-0"
                    />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
