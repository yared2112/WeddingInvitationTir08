"use client";

import { Clock, MapPin, Navigation, CalendarPlus } from "lucide-react";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";
import { downloadEventIcs } from "@/src/lib/calendarIcs";

interface ScheduleSectionProps {
  lang: Lang;
  heading: string;
  openMapBtn: string;
  addCalendarBtn: string;
}

export default function ScheduleSection({
  lang,
  heading,
  openMapBtn,
  addCalendarBtn,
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
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#9E1B32]" />
                  <div>
                    <p className="font-semibold text-[#2B2118]">{venue}</p>
                    <p className="text-xs text-[#6B5B4E]">{address}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Google Maps + Save to Calendar (.ics) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={event.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E1B32] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#821528] font-ethiopic"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>{openMapBtn}</span>
                </a>

                <button
                  type="button"
                  onClick={() => downloadEventIcs(event, lang)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4A017] bg-[#FDF6E9] px-4 py-2.5 text-xs font-bold text-[#8A6812] transition hover:bg-[#D4A017]/20 font-ethiopic"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>{addCalendarBtn}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
