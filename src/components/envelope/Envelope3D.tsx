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
    setTimeout(onComplete, 2000);
  };

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="envelope-gatekeeper"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className={`fixed inset-0 z-50 flex h-screen min-h-dvh w-full bg-white p-0 select-none sm:h-dvh sm:p-[3px] ${lang === "en" ? "english-typography" : ""}`}
        >
          <div className="relative flex h-full min-h-full w-full flex-col items-center overflow-hidden rounded-none border-0 bg-[#faf8f2] text-center text-[#342a22] sm:rounded-[25px] sm:border-[3px] sm:border-[#e6dfd3]">
            <div
              onClick={handleOpen}
              role="button"
              tabIndex={0}
              aria-label={tapPrompt}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleOpen();
                }
              }}
              className="absolute inset-0 flex flex-col items-center px-6 focus:outline-none"
              style={{ perspective: "1200px" }}
            >
              <div className="pt-[clamp(48px,10vh,128px)]">
                <p className="text-[clamp(0.875rem,min(5.6vw,5vh),2.75rem)] font-semibold uppercase tracking-[0.12em] text-[#926d32]">
                  {lang === "en" ? "YOU ARE INVITED" : "የሰርግ ጥሪ"}
                </p>
                <h1
                  className={`mt-3 max-w-[18ch] text-[clamp(2rem,min(10vw,6vh),3.75rem)] font-normal leading-tight text-[#30271f] ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
                >
                  {guestName}
                </h1>
              </div>

              <div
                className="relative mt-auto aspect-[1.48/1] max-w-160"
                style={{ width: "min(100vw, 40rem, 65vh)" }}
              >
                <div className="absolute inset-0 rounded-[11px] border-2 border-[#ddceb0] bg-[#f3e9d6]" />
                <motion.div
                  initial={{ y: 0 }}
                  animate={animating ? { y: "-95%", scale: 0.98 } : { y: 0 }}
                  transition={{
                    delay: 0.25,
                    duration: 1.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="absolute inset-x-[7%] top-[5%] bottom-[5%] z-10 flex flex-col items-center justify-center rounded-md border border-[#ddceb0] bg-[#fffdf8] px-3 text-center shadow-sm"
                >
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#926d32]">
                    {invitedPrefix}
                  </span>
                  <span
                    className={`mt-2 text-lg font-medium leading-snug text-[#342a22] ${lang === "am" ? "font-ethiopic" : "font-cormorant"}`}
                  >
                    {guestName}
                  </span>
                </motion.div>

                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={
                    animating
                      ? { rotateX: 180, zIndex: 5 }
                      : { rotateX: 0, zIndex: 30 }
                  }
                  transition={{ duration: 1.1, ease: "easeInOut" }}
                  style={{
                    transformOrigin: "top center",
                    backfaceVisibility: "hidden",
                    clipPath: "polygon(0 0, 100% 0, 50% 57%)",
                  }}
                  className="pointer-events-none absolute inset-0 z-30 rounded-t-[11px] border-t border-[#ddceb0] bg-[#ead9b9]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-[11px] border-2 border-[#ddceb0] bg-[#f2e7d2]"
                  style={{
                    clipPath:
                      "polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)",
                  }}
                />
                <svg
                  viewBox="0 0 100 68"
                  className="pointer-events-none absolute inset-0 z-30 h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M1 67 50 34 99 67"
                    fill="none"
                    stroke="#d5c29d"
                    strokeWidth=".7"
                  />
                </svg>
                <motion.div
                  animate={
                    animating
                      ? { scale: 0, opacity: 0, rotate: -20 }
                      : { scale: [1, 1.04, 1] }
                  }
                  transition={
                    animating
                      ? { duration: 0.7, ease: "easeInOut" }
                      : { repeat: Infinity, duration: 2.6, ease: "easeInOut" }
                  }
                  className="absolute left-1/2 top-[57%] z-40 -translate-x-1/2 -translate-y-1/2 scale-[0.8]"
                >
                  <WaxSealSvg monogram={WEDDING_CONFIG.monogram} />
                </motion.div>
              </div>

              <motion.p
                animate={{ opacity: [0.82, 1, 0.82] }}
                transition={{ repeat: Infinity, duration: 2.4 }}
                className={`mt-auto mb-[max(clamp(24px,18vh,160px),env(safe-area-inset-bottom))] max-w-[24rem] px-2 text-[clamp(1.25rem,min(7vw,4vh),2.25rem)] italic leading-snug text-[#806334] ${lang === "am" ? "font-ethiopic not-italic" : "font-cormorant"}`}
              >
                {lang === "en"
                  ? "Tap the red sealed envelope to open"
                  : "ለመክፈት ቀዩን ክብ ይንኩ ወይም ይጫኑ"}
              </motion.p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
