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
    <header className="relative z-40 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-5xl border-b border-[#c59b27]/45 text-[#342018] sm:mt-4">
      <div className="mx-auto flex max-w-xl items-center justify-between px-2 py-2">
        {/* Orthodox Mezmure Play / Pause Pill */}
        <button
          type="button"
          onClick={onToggleAudio}
          className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-[#2b2118] transition active:scale-95"
        >
          {isPlaying ? (
            <Volume2 className="h-3.5 w-3.5 text-[#c59b27] animate-pulse" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-[#6b5b4e]" />
          )}
          <span className="font-ethiopic">
            {isPlaying ? musicOnLabel : musicOffLabel}
          </span>
        </button>

        {/* Instant Amharic / English Toggle */}
        <button
          type="button"
          onClick={onToggleLang}
          className="flex items-center gap-1 px-2 py-1 text-xs font-semibold text-[#8C6D1F] transition active:scale-95 font-ethiopic"
        >
          <Languages className="h-3.5 w-3.5" />
          <span>{langSwitchLabel}</span>
        </button>
      </div>
    </header>
  );
}
