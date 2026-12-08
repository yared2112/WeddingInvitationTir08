import React from "react";
import { MessageSquareHeart } from "lucide-react";
import { Blessing } from "@/src/types/wedding";

interface BlessingWallProps {
  blessings: Blessing[];
  heading: string;
  emptyText: string;
}

export default function BlessingWall({
  blessings,
  heading,
  emptyText,
}: BlessingWallProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-center gap-2">
        <MessageSquareHeart className="h-5 w-5 text-[#8B1E24]" />
        <h2 className="text-center text-2xl font-bold text-[#2C241E] font-ethiopic">
          {heading}
        </h2>
      </div>

      {blessings.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#C59B27]/40 bg-white/60 p-6 text-center text-xs text-[#7A6B5D] font-ethiopic">
          {emptyText}
        </p>
      ) : (
        <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
          {blessings.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white p-4 shadow-sm border border-[#C59B27]/25 space-y-1.5"
            >
              <p className="text-sm leading-relaxed text-[#2C241E] font-ethiopic">
                “{item.message}”
              </p>
              <p className="text-xs font-semibold text-[#8C6D1F] font-ethiopic">
                — {item.author_name}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
