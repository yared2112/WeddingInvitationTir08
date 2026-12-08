"use client";

import { motion } from "framer-motion";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";
import Image from "next/image";

interface HeroSectionProps {
  lang: Lang;
  guestName: string;
  orthodoxBlessing: string;
  invitedPrefix: string;
  invitationHeading: string;
  invitationSubtitle: string;
}

export default function HeroSection({
  lang,
  guestName,
  orthodoxBlessing,
  invitedPrefix,
  invitationHeading,
  invitationSubtitle,
}: HeroSectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="text-center space-y-5"
    >
      {/* Orthodox Blessing Header */}
      <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#8C6D1F] font-ethiopic">
        ✝ {orthodoxBlessing} ✝
      </p>

      {/* Personalized Guest Pill */}
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-white px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#2C241E] shadow-sm font-ethiopic">
        <span className="text-[#8C6D1F]">{invitedPrefix}:</span>
        <span>{guestName}</span>
      </div>

      {/* Invitation Title & Couple Names */}
      <div className="space-y-2 pt-1">
        <p className="text-xs uppercase tracking-[0.25em] text-[#8B1E24] font-semibold font-ethiopic">
          {invitationHeading}
        </p>
        <h1
          className={`text-4xl sm:text-5xl font-bold text-[#2C241E] ${
            lang === "am" ? "font-ethiopic" : "font-serif"
          }`}
        >
          {WEDDING_CONFIG.programTitle[lang]}
        </h1>
      </div>

      {/* Subtitle */}
      <p className="mx-auto max-w-md text-sm sm:text-base leading-relaxed text-[#5A4D41] font-ethiopic">
        {invitationSubtitle}
      </p>

      {/* Framed Bride & Groom Hero Photograph */}
      <div className="relative mx-auto mt-6 aspect-4/5 w-full max-w-sm overflow-hidden rounded-2xl border-4 border-[#C59B27]/50 bg-[#E8DCC8] shadow-xl">
        <Image
          src={WEDDING_CONFIG.heroImage}
          alt={WEDDING_CONFIG.coupleNames[lang]}
          className="h-full w-full object-cover"
          fill
          //   sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="pointer-events-none absolute inset-2 rounded-xl border border-white/40" />
      </div>
    </motion.section>
  );
}
