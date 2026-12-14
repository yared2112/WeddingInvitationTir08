"use client";

import { Volume2, VolumeX, Languages } from "lucide-react";
import { Lang } from "@/src/types/wedding";

interface TopControlBarProps {
  lang: Lang;
  onToggleLang: () => void;
  isPlaying: boolean;
  onToggleAudio: () => void;
  musicOnLabel: string;
  musicOffLabel: string;
  langSwitchLabel: string;
}

export default function TopControlBar({
  isPlaying,
  onToggleAudio,
  onToggleLang,
  musicOnLabel,
  musicOffLabel,
  langSwitchLabel,
}: TopControlBarProps) {
  return (
    <header className="sticky top-0 z-40 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-5xl border border-[#845b29]/25 bg-[#fffdf8]/95 text-[#342018] backdrop-blur-md sm:mt-4">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        {/* Orthodox Mezmure Play / Pause Pill */}
        <button
          type="button"
          onClick={onToggleAudio}
          className="flex items-center gap-2 rounded-full bg-[#2C241E] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] shadow-sm transition active:scale-95"
        >
          {isPlaying ? (
            <Volume2 className="h-4 w-4 text-[#C59B27] animate-pulse" />
          ) : (
            <VolumeX className="h-4 w-4 text-[#A39589]" />
          )}
          <span className="font-ethiopic">
            {isPlaying ? musicOnLabel : musicOffLabel}
          </span>
        </button>

        {/* Instant Amharic / English Toggle */}
        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1.5 rounded-full border border-[#C59B27] bg-white px-4 py-1.5 text-xs font-bold text-[#8C6D1F] shadow-sm transition hover:bg-[#C59B27]/10 active:scale-95 font-ethiopic"
        >
          <Languages className="h-3.5 w-3.5" />
          <span>{langSwitchLabel}</span>
        </button>
      </div>
    </header>
  );
}
