"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import WaxSealSvg from "./WaxSealSvg";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";
import { Lang } from "@/src/types/wedding";

interface Envelope3DProps {
  lang: Lang;
  isOpen: boolean;
  guestName: string;
  tapPrompt: string;
  invitedPrefix: string;
  onTriggerAudio: () => void;
  onComplete: () => void;
}

export default function Envelope3D({
  lang,
  isOpen,
  guestName,
  tapPrompt,
  invitedPrefix,
  onTriggerAudio,
  onComplete,
}: Envelope3DProps) {
  const [animating, setAnimating] = useState(false);

  const handleOpen = () => {
    if (animating || isOpen) return;
    setAnimating(true);
    onTriggerAudio();

    // Let the card remain fully visible for four seconds before revealing the page.
    setTimeout(() => {
      onComplete();
    }, 3600);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-gatekeeper"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: "blur(4px)" }}
          transition={{ duration: 0.65, ease: "easeInOut", delay: 0.2 }}
          className={`fixed inset-0 z-50 flex h-dvh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#FFFDF8_0%,#F6E6C6_100%)] px-0 select-none sm:px-4 ${lang === "en" ? "english-typography" : ""}`}
        >
          {/* 3D Perspective Container */}
          <div
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            aria-label={tapPrompt}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleOpen();
            }}
            className="absolute inset-0 h-full w-full cursor-pointer focus:outline-none sm:relative sm:inset-auto sm:aspect-4/3 sm:h-auto sm:max-w-md"
            style={{ perspective: "1400px" }}
          >
            {/* Envelope Back Base */}
            <div className="absolute inset-0 rounded-none border-2 border-[#D4A017]/60 bg-linear-to-br from-[#FFFDF9] to-[#F7EBD5] shadow-[0_20px_50px_rgba(140,109,31,0.22)] sm:rounded-2xl" />

            {/* Inner Invitation Card Sliding Out */}
            <motion.div
              initial={{ y: 0 }}
              animate={animating ? { y: "-55%", scale: 1.02 } : { y: 0 }}
              transition={{
                delay: 0.8,
                duration: 1.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="absolute inset-x-5 top-[12%] bottom-[12%] z-10 flex flex-col items-center justify-center rounded-xl border border-[#D4A017]/50 bg-white p-6 text-center shadow-lg"
            >
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9E1B32]">
                {invitedPrefix}
              </span>
              <h2 className={`mt-2 text-xl sm:text-2xl font-bold text-[#2B2118] leading-snug ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}>
                {guestName}
              </h2>
              <div className="my-3 h-0.5 w-20 bg-linear-to-r from-transparent via-[#D4A017] to-transparent" />
              <p className="text-xs font-medium text-[#6B5B4E] font-serif italic">
                {/* {WEDDING_CONFIG.dualDateDisplay.gregorian_en} */}
              </p>
            </motion.div>

            {/* Front Left, Right & Bottom Pocket Flaps */}
            <div
              className="pointer-events-none absolute inset-0 z-20 rounded-none bg-linear-to-b from-[#FDF5E6] to-[#F2DFBA] sm:rounded-2xl"
              style={{
                clipPath: "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)",
              }}
            />

            {/* Subtle Pocket Seam Highlight */}
            <div
              className="absolute inset-0 z-20 rounded-2xl border-b-2 border-[#D4A017]/40 pointer-events-none"
              style={{
                clipPath: "polygon(0 100%, 50% 54%, 100% 100%)",
                backgroundColor: "rgba(255, 255, 255, 0.35)",
              }}
            />

            {/* 3D Rotating Top Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={
                animating
                  ? { rotateX: 180, zIndex: 5 }
                  : { rotateX: 0, zIndex: 30 }
              }
              transition={{ duration: 1.2, ease: "easeInOut" }}
              style={{
                transformOrigin: "top center",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                clipPath: "polygon(0 0, 100% 0, 50% 58%)",
              }}
              className="absolute inset-0 rounded-t-2xl bg-linear-to-b from-[#F5E4C3] to-[#E9CE9A] shadow-md pointer-events-none"
            >
              <div
                className="absolute inset-0 bg-linear-to-b from-[#E8D2AA] to-[#D7BC8C]"
                style={{
                  transform: "rotateX(180deg)",
                  backfaceVisibility: "hidden",
                }}
              />
            </motion.div>

            {/* Clickable Wax Seal Button */}
            <motion.div
              animate={
                animating
                  ? { scale: 0, opacity: 0, rotate: -25 }
                  : { scale: [1, 1.06, 1] }
              }
              transition={
                animating
                  ? { duration: 0.9, ease: "easeInOut" }
                  : { repeat: Infinity, duration: 2.4, ease: "easeInOut" }
              }
              className="absolute left-1/2 top-[53%] z-40 -translate-x-1/2 -translate-y-1/2"
            >
              <WaxSealSvg monogram={WEDDING_CONFIG.monogram} />
            </motion.div>
          </div>

          {/* Pulsing Tap Instruction */}
          <motion.p
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-4 right-4 z-40 mt-0 rounded-full border border-[#845b29]/30 bg-[#fffdf8]/95 px-5 py-3 text-center text-sm font-bold text-[#56370f] shadow-lg backdrop-blur-md font-ethiopic sm:static sm:mt-8 sm:px-5 sm:py-2"
          >
            {tapPrompt}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
