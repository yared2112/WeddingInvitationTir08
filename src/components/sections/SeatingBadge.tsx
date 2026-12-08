import React from "react";
import { Armchair } from "lucide-react";

interface SeatingBadgeProps {
  tableNumber?: string | null;
  title: string;
}

export default function SeatingBadge({
  tableNumber,
  title,
}: SeatingBadgeProps) {
  if (!tableNumber || tableNumber.trim() === "") {
    return null;
  }

  return (
    <section className="rounded-2xl border-2 border-dashed border-[#C59B27]/70 bg-white p-5 text-center shadow-sm">
      <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D1F] font-ethiopic">
        <Armchair className="h-4 w-4 text-[#8B1E24]" />
        <span>{title}</span>
      </div>
      <p className="mt-1.5 text-lg sm:text-xl font-bold text-[#2C241E] font-ethiopic">
        {tableNumber}
      </p>
    </section>
  );
}
