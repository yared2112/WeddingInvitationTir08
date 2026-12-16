"use client";

import { useEffect } from "react";
import { motion, useAnimationControls } from "framer-motion";
import Image from "next/image";
import { Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface HeroSectionProps {
  lang: Lang;
  guestName: string;
  orthodoxBlessing: string;
  invitedPrefix: string;
  invitationHeading: string;
  invitationSubtitle: string;
  isVisible: boolean;
}

export default function HeroSection({
  lang,
  guestName,
  orthodoxBlessing,
  invitedPrefix,
  invitationHeading,
  invitationSubtitle,
  isVisible,
}: HeroSectionProps) {
  const blessing = useAnimationControls();
  const guest = useAnimationControls();
  const heroImage = useAnimationControls();
  const title = useAnimationControls();

  useEffect(() => {
    if (!isVisible) return;
    let cancelled = false;
    const sequence = async () => {
      await blessing.start({
        opacity: 1,
        y: -10,
        scale: 1,
        filter: "blur(0px)",
        transition: { duration: 2.6, ease: [0.22, 1, 0.36, 1] },
      });
      if (cancelled) return;
      await new Promise((resolve) => setTimeout(resolve, 1400));
      if (cancelled) return;
      await guest.start("stitched");
      if (cancelled) return;
      await heroImage.start("visible");
      if (cancelled) return;
      await title.start("visible");
    };
    void sequence();
    return () => {
      cancelled = true;
    };
  }, [isVisible, blessing, guest, heroImage, title]);

  return (
    <section className="space-y-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 20, scale: 0.94, filter: "blur(5px)" }}
        animate={blessing}
        className="text-xs font-semibold tracking-wide text-[#8C6D1F] font-ethiopic sm:text-sm"
      >
        ✝ {orthodoxBlessing} ✝
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={guest}
        variants={{
          stitched: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 1.7, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        className="relative mx-auto mt-6 aspect-5/5 w-full max-w-sm overflow-hidden rounded-2xl border-4 border-[#c5a66d]/60 px-7 py-8 shadow-[0_8px_24px_rgba(74,45,28,0.18)] sm:min-h-64 sm:py-10"
      >
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={heroImage}
          variants={{
            visible: {
              opacity: 1,
              scale: 1,
              transition: { duration: 2.4, ease: [0.22, 1, 0.36, 1] },
            },
          }}
          className="absolute inset-0"
          aria-hidden="true"
        >
          <Image
            src={WEDDING_CONFIG.heroImage}
            alt=""
            fill
            priority
            sizes="(max-width: 640px) 80vw, 416px"
            className="object-cover object-[center_62%]"
            aria-hidden="true"
          />
        </motion.div>
        <div className="absolute inset-0 bg-linear-to-r from-[#211714]/55 via-[#211714]/25 to-[#211714]/45" />
        <div className="relative z-10 rounded-xl bg-[#fffaf0]/60 px-3 py-1 shadow-sm backdrop-blur-[1px]">
          <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#563718] sm:text-[14px]">
            {invitedPrefix}
          </p>
          <div className="relative my-2 h-px bg-linear-to-r from-transparent via-[#9d762e]/70 to-transparent" />
          <motion.p
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={guest}
            variants={{
              stitched: {
                clipPath: "inset(0 0% 0 0)",
                transition: { delay: 0.4, duration: 1.8, ease: "easeOut" },
              },
            }}
            aria-label={guestName}
            className={`relative text-base font-semibold leading-snug text-[#38242a] sm:text-lg ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
          >
            {guestName}
          </motion.p>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={title}
        variants={{
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        className="relative mx-auto max-w-2xl overflow-hidden rounded-4xl border border-[#c69b4a]/40 bg-[linear-gradient(145deg,rgba(255,253,248,0.97),rgba(250,239,220,0.92))] px-5 py-7 shadow-[0_18px_48px_rgba(75,39,25,0.14)] sm:px-9 sm:py-9"
      >
        <div className="pointer-events-none absolute inset-2 rounded-3xl border border-[#c69b4a]/25" />
        <p className={`relative text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8B1E24] sm:text-xs ${lang === "am" ? "font-ethiopic" : "font-great-vibes text-lg normal-case tracking-normal sm:text-xl"}`}>
          {invitationHeading}
        </p>
        <h1
          className={`relative mx-auto mt-3 max-w-xl text-3xl font-bold leading-tight text-[#43242b] sm:text-5xl ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
        >
          {WEDDING_CONFIG.programTitle[lang]}
        </h1>
        <div
          className="mx-auto my-4 flex max-w-xs items-center gap-3 text-[#b58b42]"
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#b58b42]/70" />
          ✦
          <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#b58b42]/70" />
        </div>
        <p className="relative mx-auto max-w-lg text-sm leading-relaxed text-[#5A4D41] font-ethiopic sm:text-base">
          {invitationSubtitle}
        </p>
      </motion.div>
    </section>
  );
}
