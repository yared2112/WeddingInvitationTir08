"use client";

import { Clock, MapPin, ExternalLink } from "lucide-react";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface ScheduleSectionProps {
  lang: Lang;
  heading: string;
}

export default function ScheduleSection({
  lang,
  heading,
}: ScheduleSectionProps) {
  return (
    <section className="space-y-5">
      <h2 className="text-center text-2xl font-bold text-[#2B2118] font-ethiopic">
        {heading}
      </h2>

      <div className="space-y-4">
        {WEDDING_CONFIG.events.map((event) => {
          const time = lang === "am" ? event.time_am : event.time_en;
          const title = lang === "am" ? event.title_am : event.title_en;
          const venue = lang === "am" ? event.venue_am : event.venue_en;
          const address = lang === "am" ? event.address_am : event.address_en;

          return (
            <div
              key={event.id}
              className="rounded-3xl bg-white p-5 sm:p-6 shadow-[0_10px_28px_rgba(212,160,23,0.1)] border border-[#D4A017]/35 space-y-4"
            >
              {/* Event Time */}
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF6E9] px-3.5 py-1 text-xs font-bold text-[#9E1B32] border border-[#D4A017]/30 font-ethiopic">
                <Clock className="h-3.5 w-3.5 text-[#D4A017]" />
                <span>{time}</span>
              </div>

              {/* Event Title & Venue */}
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-bold text-[#2B2118] font-ethiopic">
                  {title}
                </h3>
                <div className="flex items-start gap-2 text-sm text-[#6B5B4E] font-ethiopic">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#1B6B43]" />
                  <div>
                    <p className="font-semibold text-[#2B2118]">{venue}</p>
                    <p className="text-xs text-[#6B5B4E]">{address}</p>
                  </div>
                </div>
              </div>

              <a
                href={event.map_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} — ${venue}, ${address}. Open in Google Maps`}
                className="group/map block overflow-hidden rounded-2xl border border-[#D4A017]/40 bg-[#FDF6E9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B32]"
              >
                <iframe
                  title={`${venue} map`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(`${venue}, ${address}, Yeka Subcity, Addis Ababa, Ethiopia`)}&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="pointer-events-none h-48 w-full border-0 sm:h-56"
                />
                <span className="flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-[#8A6812] transition group-hover/map:bg-[#D4A017]/15 font-ethiopic">
                  <ExternalLink className="h-3.5 w-3.5" />
                  {lang === "am" ? "በGoogle Maps ይክፈቱ" : "Open in Google Maps"}
                </span>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
