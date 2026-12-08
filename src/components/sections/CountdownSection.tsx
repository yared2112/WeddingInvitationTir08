"use client";

import { useState, useEffect } from "react";
import { Calendar } from "lucide-react";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface CountdownSectionProps {
  lang: Lang;
  heading: string;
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

  return (
    <section className="rounded-3xl bg-linear-to-br from-[#9E1B32] via-[#861529] to-[#6B0F20] p-6 sm:p-7 text-center text-white shadow-[0_18px_40px_rgba(158,27,50,0.22)] border-2 border-[#D4A017]/50 space-y-5">
      {/* Dual Ethiopian & Gregorian Date Banner */}
      <div className="space-y-1 border-b border-white/15 pb-4">
        <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#FDE68A]">
          <Calendar className="h-4 w-4 text-[#FDE68A]" />
          <span className="font-ethiopic">{primaryDate}</span>
        </div>
        <p className="text-xs text-[#F7E7B4]/90 font-ethiopic">
          {secondaryDate}
        </p>
      </div>

      {/* Live Countdown Grid */}
      <div>
        <h2 className="mb-4 text-xs sm:text-sm font-semibold tracking-wide text-white/95 font-ethiopic">
          {heading}
        </h2>
        <div className="grid grid-cols-4 gap-2.5">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="rounded-2xl bg-white/15 px-2 py-3.5 backdrop-blur-sm border border-[#F7E7B4]/30 shadow-inner"
            >
              <div className="text-2xl sm:text-3xl font-bold text-[#FDE68A] font-serif tabular-nums drop-shadow-sm">
                {String(unit.value).padStart(2, "0")}
              </div>
              <div className="mt-1 text-[11px] font-medium text-white/90 font-ethiopic">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
