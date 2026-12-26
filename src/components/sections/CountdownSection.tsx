"use client";

import { useEffect, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface CountdownSectionProps {
  lang: Lang;
  heading: string;
  addCalendarBtn: string;
  labels: {
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
}

export default function CountdownSection({
  lang,
  heading,
  addCalendarBtn,
  labels,
}: CountdownSectionProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetMs = new Date(WEDDING_CONFIG.targetDateIso).getTime();
    const updateTimer = () => {
      const diff = Math.max(0, targetMs - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const primaryDate =
    lang === "am"
      ? WEDDING_CONFIG.dualDateDisplay.ethiopian_am
      : WEDDING_CONFIG.dualDateDisplay.gregorian_en;
  const secondaryDate =
    lang === "am"
      ? WEDDING_CONFIG.dualDateDisplay.gregorian_am
      : WEDDING_CONFIG.dualDateDisplay.ethiopian_en;

  const units = [
    { label: labels.days, value: timeLeft.days },
    { label: labels.hours, value: timeLeft.hours },
    { label: labels.minutes, value: timeLeft.minutes },
    { label: labels.seconds, value: timeLeft.seconds },
  ];

  const event = WEDDING_CONFIG.events[0];
  const calendarDates = `${formatCalendarDate(event.start_iso)}/${formatCalendarDate(event.end_iso)}`;
  const calendarTitle = `${WEDDING_CONFIG.coupleNames[lang].join(" ")} - ${lang === "am" ? event.title_am : event.title_en}`;
  const calendarLocation = `${lang === "am" ? event.venue_am : event.venue_en}, ${lang === "am" ? event.address_am : event.address_en}`;
  const calendarUrl = new URL("https://calendar.google.com/calendar/render");
  calendarUrl.search = new URLSearchParams({
    action: "TEMPLATE",
    text: calendarTitle,
    dates: calendarDates,
    details: `${lang === "am" ? event.title_am : event.title_en}\nGoogle Maps: ${event.map_url}`,
    location: calendarLocation,
  }).toString();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#d6bd8a]/60 bg-[#fffaf1] p-6 text-center text-[#402b27] sm:p-8">
      <div className="relative z-10">
        <h2 className={`text-lg font-semibold text-[#80592d] sm:text-xl ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}>
          {heading}
        </h2>

        <div className="mx-auto mt-6 flex w-full flex-col items-center">
          <div
            className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#c59b5e]/70 bg-[#fffdf8] sm:h-40 sm:w-40"
            role="img"
            aria-label="H and Y monogram"
          >
            <svg viewBox="0 0 160 160" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle cx="80" cy="80" r="72" fill="none" stroke="#c59b5e" strokeWidth="1" />
              <path d="M42 115h76M52 124h56" fill="none" stroke="#c59b5e" strokeWidth="1" />
              <text x="80" y="96" textAnchor="middle" fontFamily="Georgia,serif" fontSize="39" fontStyle="italic" fill="#7b2434">
                H<tspan fontSize="17" fontStyle="normal" fill="#b08a49"> &amp; </tspan>Y
              </text>
              <circle cx="80" cy="29" r="2" fill="#b08a49" />
            </svg>
          </div>

          <h3 className={`mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#80592d] sm:text-base ${lang === "am" ? "font-ethiopic" : ""}`}>
            {lang === "am" ? "የሰርጉ ቀን" : "Wedding Date"}
          </h3>
          <p className="mt-2 text-base font-semibold leading-relaxed text-[#402b27] sm:text-lg">
            <span className="block font-ethiopic">{primaryDate}</span>
            <span className="mt-1 block text-sm font-medium text-[#765e51] font-ethiopic sm:text-base">
              {secondaryDate}
            </span>
          </p>
        </div>

        <p className="mt-6 text-xs font-medium text-[#765e51] sm:text-sm">
          {lang === "am" ? "የሰርጋችን ቀን ቀሪ ጊዜ" : "Time remaining until our wedding"}
        </p>
        <div className="mx-auto mt-4 flex max-w-lg items-stretch justify-center" role="timer" aria-live="off">
          {units.map((unit) => (
            <div key={unit.label} className="flex min-w-0 flex-1 items-stretch">
              {unit !== units[0] && (
                <span aria-hidden="true" className="mx-1.5 w-px bg-[#c9bda7] sm:mx-3" />
              )}
              <div aria-label={`${unit.value} ${unit.label}`} className="min-w-0 flex-1 py-1">
                <div className="font-cormorant text-3xl font-medium leading-none text-[#5f392c] tabular-nums sm:text-5xl">
                  {String(unit.value).padStart(2, "0")}
                </div>
                <div className="mt-2 truncate text-[9px] font-medium text-[#765e51] font-ethiopic sm:text-xs">
                  {unit.label}
                </div>
              </div>
            </div>
          ))}
        </div>
        <a
          href={calendarUrl.toString()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-[#9a7137]/50 px-4 py-2 text-xs font-medium text-[#704e1c] transition hover:bg-[#fff8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32]"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>{addCalendarBtn}</span>
        </a>
      </div>
    </section>
  );
}

function formatCalendarDate(isoDate: string): string {
  return new Date(isoDate)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function FloralCorners() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_55%_55%,#f0b0b9_0_11%,#d9788a_12%_22%,#f5cbd0_23%_31%,transparent_32%),radial-gradient(ellipse_at_22%_78%,#778b69_0_8%,transparent_9%),radial-gradient(ellipse_at_82%_24%,#899977_0_8%,transparent_9%)] opacity-90 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_45%_55%,#f4d8c8_0_12%,#e7a1aa_13%_23%,#f5cbd0_24%_31%,transparent_32%),radial-gradient(ellipse_at_20%_25%,#778b69_0_8%,transparent_9%),radial-gradient(ellipse_at_80%_78%,#899977_0_8%,transparent 9%)] opacity-90 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -bottom-12 -left-9 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_60%_40%,#f0b0b9_0_11%,#d9788a_12%_22%,#f5cbd0_23%_31%,transparent_32%),radial-gradient(ellipse_at_22%_78%,#778b69_0_8%,transparent_9%)] opacity-80 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -bottom-12 -right-9 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_45%_45%,#f4d8c8_0_12%,#e7a1aa_13%_23%,#f5cbd0_24%_31%,transparent 32%),radial-gradient(ellipse_at_80%_78%,#899977_0_8%,transparent 9%)] opacity-80 blur-[1px] sm:h-40 sm:w-40" />
    </div>
  );
}
