"use client";

import { useState, useEffect, useRef, PointerEvent } from "react";
import { CalendarPlus, Hand } from "lucide-react";
import { motion } from "framer-motion";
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
  addCalendarBtn,
  labels,
}: CountdownSectionProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [revealed, setRevealed] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);
  const [scratchedPoints, setScratchedPoints] = useState<
    { x: number; y: number }[]
  >([]);
  const scratchRef = useRef<HTMLDivElement>(null);
  const isScratching = useRef(false);

  useEffect(() => {
    const targetMs = new Date(WEDDING_CONFIG.targetDateIso).getTime();

    const updateTimer = () => {
      // const now = Date.now();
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

  const scratch = (event: PointerEvent<HTMLDivElement>) => {
    if (revealed || !isScratching.current || !scratchRef.current) return;
    const bounds = scratchRef.current.getBoundingClientRect();
    const point = {
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
    };
    setScratchedPoints((points) => [...points.slice(-100), point]);
    const progress = Math.min(100, scratchedPoints.length * 1.7);
    setScratchProgress(progress);
    if (progress >= 100) setRevealed(true);
  };

  const startScratch = (event: PointerEvent<HTMLDivElement>) => {
    if (revealed) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    isScratching.current = true;
    scratch(event);
  };

  const stopScratch = () => {
    isScratching.current = false;
  };

  const event = WEDDING_CONFIG.events[0];
  const calendarDates = `${formatCalendarDate(event.start_iso)}/${formatCalendarDate(event.end_iso)}`;
  const calendarTitle = `${WEDDING_CONFIG.coupleNames[lang]} - ${lang === "am" ? event.title_am : event.title_en}`;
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
    <section className="relative overflow-hidden rounded-3xl border border-[#d6bd8a]/60 bg-[#fffaf1]/95 p-6 text-center text-[#402b27] shadow-[0_22px_55px_rgba(68,35,35,0.16)] backdrop-blur-sm sm:p-8">
      <FloralCorners />
      <div className="relative z-10">
        <div className="relative mx-auto flex aspect-square w-full max-w-88 items-center justify-center">
          <svg
            viewBox="0 0 260 240"
            className="absolute inset-0 h-full w-full drop-shadow-[0_14px_18px_rgba(82,12,32,0.2)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="loveHeart" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#8f1730" />
                <stop offset="1" stopColor="#570d22" />
              </linearGradient>
              <linearGradient id="goldScratch" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#fff0b5" />
                <stop offset=".35" stopColor="#c99a42" />
                <stop offset=".7" stopColor="#f8df91" />
                <stop offset="1" stopColor="#a87521" />
              </linearGradient>
            </defs>
            <motion.path
              d="M130 222 25 120C-8 77 30 19 79 35c23 7 40 25 51 42 11-17 28-35 51-42 49-16 87 42 54 85z"
              fill="url(#loveHeart)"
              stroke="#d9b866"
              strokeWidth="3"
              animate={
                revealed
                  ? {
                      stroke: "#fff0a8",
                      strokeWidth: 7,
                      filter: "drop-shadow(0 0 10px rgba(255, 214, 112, 0.95))",
                    }
                  : {
                      stroke: "#d9b866",
                      strokeWidth: 3,
                      filter: "drop-shadow(0 0 0px rgba(255, 214, 112, 0))",
                    }
              }
              transition={{ duration: 3.2, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* A second gold stroke draws slowly around the heart after scratching. */}
            <motion.path
              d="M130 222 25 120C-8 77 30 19 79 35c23 7 40 25 51 42 11-17 28-35 51-42 49-16 87 42 54 85z"
              fill="none"
              stroke="#fff0a8"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={
                revealed
                  ? { pathLength: 1, opacity: [0, 1, 1] }
                  : { pathLength: 0, opacity: 0 }
              }
              transition={{
                pathLength: { duration: 3.4, ease: "easeInOut" },
                opacity: { duration: 0.35 },
              }}
              style={{
                filter: "drop-shadow(0 0 7px rgba(255, 214, 112, 0.95))",
              }}
            />
          </svg>
          <div className="absolute inset-[29%] flex flex-col items-center justify-center text-center">
            <div
              className={`transition duration-700 ${revealed ? "scale-100 opacity-100" : "scale-90 opacity-0 blur-sm"}`}
              aria-live="polite"
            >
              <div
                className={`font-serif text-sm font-semibold uppercase tracking-[0.16em] text-[#fff1c9] drop-shadow-[0_2px_5px_rgba(0,0,0,0.5)] sm:text-base ${lang === "am" ? "font-ethiopic" : ""}`}
              >
                {lang === "am" ? "የሰርጉ ቀን" : "Wedding Date"}
              </div>
              <div className="mt-2 text-[9px] font-semibold leading-snug text-[#fff8e8] sm:text-[10px]">
                <span className="block font-ethiopic">{primaryDate}</span>
                <span className="mt-0.5 block font-ethiopic opacity-90">
                  {secondaryDate}
                </span>
              </div>
            </div>
          </div>
          {!revealed && (
            <>
              <div
                ref={scratchRef}
                className="absolute left-[30%] top-[27%] z-20 h-[44%] w-[40%] touch-none cursor-crosshair overflow-hidden border border-[#f8e7b1]/90 bg-[linear-gradient(135deg,#fff0b5_0%,#c99a42_24%,#f9e8ae_48%,#b88635_72%,#f0d587_100%)] shadow-[inset_0_2px_8px_rgba(255,255,255,0.8),0_6px_16px_rgba(0,0,0,0.24)]"
                style={{
                  clipPath:
                    "polygon(50% 100%, 5% 49%, 2% 32%, 8% 17%, 22% 9%, 36% 12%, 50% 30%, 64% 12%, 78% 9%, 92% 17%, 98% 32%, 95% 49%)",
                }}
                onPointerDown={startScratch}
                onPointerMove={scratch}
                onPointerUp={stopScratch}
                onPointerCancel={stopScratch}
                role="button"
                tabIndex={0}
                aria-label="Scratch the gold heart center to reveal the days together"
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ")
                    setRevealed(true);
                }}
              >
                <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(255,255,255,0.75),transparent_45%)]" />
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {scratchedPoints.map((point, index) => (
                    <circle
                      key={index}
                      cx={point.x}
                      cy={point.y}
                      r="8"
                      fill="#6a1028"
                      opacity=".96"
                    />
                  ))}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-[#502719]">
                  <motion.span
                    animate={{ y: [0, 4, 0], scale: [1, 1.06, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Hand className="h-6 w-6 rotate-[-35deg] fill-[#fff4d6] drop-shadow" />
                  </motion.span>
                  <span className="mt-1 max-w-36 px-2 text-[9px] font-bold leading-tight sm:text-[10px] font-ethiopic">
                    {lang === "am"
                      ? "የሰርጉን ቀን ለማወቅ እዚህ ጋር ይፋቁ"
                      : "Scratch Here to Reveal Our Journey"}
                  </span>
                </div>
              </div>
              <motion.div
                className="pointer-events-none absolute left-[30%] top-[27%] z-10 h-[44%] w-[40%]"
                style={{
                  clipPath: `polygon(50% 100%, 5% 49%, 2% 32%, 8% 17%, 22% 9%, 36% 12%, 50% 30%, 64% 12%, 78% 9%, 92% 17%, 98% 32%, 95% 49%) inset(0 ${100 - scratchProgress}% 0 0)`,
                }}
                animate={
                  revealed
                    ? { scale: 1.8, opacity: 0 }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            </>
          )}
        </div>
        <p className="mt-3 text-xs font-medium text-[#765e51]">
          {revealed
            ? lang === "am"
              ? "የሰርጉ ቀን ለመድረስ የቀረው ቀን"
              : "Remaining Days for Our Wedding"
            : lang === "am"
              ? "ጣትዎትን ወይም ማውዟን በመጠቀም ወርቃማውን ቦታ ይፋቁ"
              : "Use your finger or mouse to scratch the gold center"}
        </p>
        <div className="mt-5 grid grid-cols-4 gap-1.5 sm:gap-2.5">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="min-w-0 rounded-xl border border-[#9a7137]/20 bg-white/75 px-1 py-2 shadow-sm sm:px-2 sm:py-2.5"
            >
              <div className="text-base font-bold text-[#865d24] font-serif tabular-nums sm:text-2xl">
                {String(unit.value).padStart(2, "0")}
              </div>
              <div className="mt-1 truncate text-[9px] font-medium text-[#5d4940] font-ethiopic sm:text-[10px]">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
        <a
          href={calendarUrl.toString()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#b9914c]/60 bg-[#fff8e8] px-4 py-3 text-sm font-semibold text-[#704e1c] shadow-sm transition hover:bg-[#f8edcf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32]"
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
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_55%_55%,#f0b0b9_0_11%,#d9788a_12%_22%,#f5cbd0_23%_31%,transparent_32%),radial-gradient(ellipse_at_22%_78%,#778b69_0_8%,transparent_9%),radial-gradient(ellipse_at_82%_24%,#899977_0_8%,transparent_9%)] opacity-90 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_45%_55%,#f4d8c8_0_12%,#e7a1aa_13%_23%,#f5cbd0_24%_31%,transparent 32%),radial-gradient(ellipse_at_20%_25%,#778b69_0_8%,transparent 9%),radial-gradient(ellipse_at_80%_78%,#899977_0_8%,transparent 9%)] opacity-90 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -bottom-12 -left-9 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_60%_40%,#f0b0b9_0_11%,#d9788a_12%_22%,#f5cbd0_23%_31%,transparent_32%),radial-gradient(ellipse_at_22%_78%,#778b69_0_8%,transparent_9%)] opacity-80 blur-[1px] sm:h-40 sm:w-40" />
      <div className="absolute -bottom-12 -right-9 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_45%_45%,#f4d8c8_0_12%,#e7a1aa_13%_23%,#f5cbd0_24%_31%,transparent 32%),radial-gradient(ellipse_at_80%_78%,#899977_0_8%,transparent 9%)] opacity-80 blur-[1px] sm:h-40 sm:w-40" />
    </div>
  );
}
