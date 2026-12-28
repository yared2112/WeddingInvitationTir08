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
    <section className="hero-section space-y-0 overflow-hidden text-center">
      <motion.p
        initial={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        animate={blessing}
        className="px-5 pt-[clamp(24px,6vh,56px)] text-xs font-semibold tracking-wide text-[#8C6D1F] font-ethiopic sm:text-sm"
      >
        {orthodoxBlessing}
      </motion.p>

      <motion.div
        initial={{ opacity: 1, y: 0, scale: 1 }}
        animate={guest}
        variants={{
          stitched: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 1.7, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        className="relative mt-6 h-[min(68vw,28rem)] min-h-64 w-full overflow-hidden sm:mt-7"
      >
        <motion.div
          initial={{ opacity: 1, scale: 1 }}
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
            sizes="(max-width: 640px) 100vw, 672px"
            className="object-cover object-[center_58%] saturate-[.82] sepia-[.08] contrast-[.96]"
            aria-hidden="true"
          />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 1, y: 0, scale: 1 }}
        animate={guest}
        variants={{
          stitched: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        className="mx-auto max-w-2xl px-5 pt-6 sm:px-8 sm:pt-8"
      >
        <p className={`text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6d1f] sm:text-sm ${lang === "am" ? "font-ethiopic" : ""}`}>
          {invitedPrefix}
        </p>
        <p
          aria-label={guestName}
          className={`mt-2 text-lg font-semibold leading-snug text-[#38242a] sm:text-xl ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
        >
          {guestName}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 1, y: 0, scale: 1 }}
        animate={title}
        variants={{
          visible: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { duration: 1.8, ease: [0.22, 1, 0.36, 1] },
          },
        }}
        className="relative mx-auto max-w-2xl px-5 pb-[clamp(24px,6vh,56px)] pt-5 sm:px-8"
      >
        <h1
          className={`mx-auto max-w-xl text-[clamp(2.15rem,7vw,4rem)] font-semibold leading-[1.12] tracking-[.01em] text-[#43242b] ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
        >
          {WEDDING_CONFIG.coupleNames[lang].map((namePart) => (
            <span key={namePart} className="block">
              {namePart}
            </span>
          ))}
        </h1>
        <p className={`mt-3 text-sm font-semibold tracking-wide text-[#8B1E24] sm:text-base ${lang === "am" ? "font-ethiopic" : "font-cormorant text-lg"}`}>
          {invitationHeading}
        </p>
        <div
          className="mx-auto my-4 flex max-w-xs items-center gap-3 text-[#b58b42]"
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-linear-to-r from-transparent to-[#b58b42]/70" />
          ✦
          <span className="h-px flex-1 bg-linear-to-l from-transparent to-[#b58b42]/70" />
        </div>
        <p className="relative mx-auto max-w-lg text-sm leading-[1.9] tracking-[.01em] text-[#5A4D41] font-ethiopic sm:text-base">
          {invitationSubtitle}
        </p>
      </motion.div>
    </section>
  );
}
