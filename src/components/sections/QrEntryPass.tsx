"use client";

import { QRCodeSVG } from "qrcode.react";
import { Ticket, Users, Armchair, Sparkles } from "lucide-react";
import { Guest, Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

interface QrEntryPassProps {
  guest: Guest;
  lang: Lang;
  heading: string;
  instruction: string;
  guestsLabel: string;
  tableLabel: string;
}

export default function QrEntryPass({
  guest,
  lang,
  heading,
  instruction,
  guestsLabel,
  tableLabel,
}: QrEntryPassProps) {
  if (guest.rsvp_status !== "attending") return null;

  const displayName = lang === "am" ? guest.full_name_am : guest.full_name_en;
  const hasTable = Boolean(
    guest.table_number && guest.table_number.trim() !== "",
  );

  // Compact JSON payload for venue usher QR scanners
  const qrPayload = JSON.stringify({
    code: guest.invite_code,
    name: guest.full_name_en,
    guests: guest.attending_count,
    ...(hasTable ? { table: guest.table_number } : {}),
  });

  return (
    <div className="mt-6 overflow-hidden rounded-3xl border-2 border-[#D4A017] bg-[#FFFDF8] shadow-[0_14px_34px_rgba(158,27,50,0.16)]">
      {/* Royal Crimson & Gold Pass Header */}
      <div className="relative bg-linear-to-r from-[#9E1B32] via-[#861529] to-[#9E1B32] px-5 py-4 text-center text-white border-b-2 border-[#D4A017]">
        <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FDE68A] font-ethiopic">
          <Ticket className="h-4 w-4 text-[#FDE68A]" />
          <span>{heading}</span>
        </div>
        <p className="mt-1 text-sm font-semibold text-white/95 font-serif tracking-wide">
          {WEDDING_CONFIG.coupleNames[lang].map((namePart) => (
            <span key={namePart} className="block">
              {namePart}
            </span>
          ))}
        </p>
      </div>

      {/* QR Code & Guest Details Body */}
      <div className="flex flex-col items-center p-6 text-center space-y-4 bg-[radial-gradient(circle_at_top,#FDF6E9_0%,#FFFDF8_70%)]">
        {/* Framed QR Code */}
        <div className="relative rounded-2xl bg-white p-4 shadow-md border-2 border-[#D4A017]/50">
          <QRCodeSVG
            value={qrPayload}
            size={172}
            bgColor="#FFFFFF"
            fgColor="#2B2118"
            level="M"
          />
        </div>

        {/* Guest Name & Invite Code */}
        <div className="space-y-1">
          <h4 className="text-lg sm:text-xl font-bold text-[#2B2118] font-ethiopic">
            {displayName}
          </h4>
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FDF6E9] px-3 py-0.5 text-[11px] font-mono font-bold text-[#8A6812] border border-[#D4A017]/30">
            <Sparkles className="h-3 w-3 text-[#D4A017]" />
            <span>PASS ID: {guest.invite_code.toUpperCase()}</span>
          </div>
        </div>

        {/* Party Size & Optional Table Pill Row */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B6B43]/10 px-3.5 py-1.5 text-xs font-bold text-[#1B6B43] border border-[#1B6B43]/25 font-ethiopic">
            <Users className="h-3.5 w-3.5 text-[#1B6B43]" />
            {guestsLabel}: {guest.attending_count}
          </span>

          {hasTable && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF6E9] px-3.5 py-1.5 text-xs font-bold text-[#9E1B32] border border-[#D4A017]/50 font-ethiopic">
              <Armchair className="h-3.5 w-3.5 text-[#D4A017]" />
              {tableLabel}: {guest.table_number}
            </span>
          )}
        </div>

        {/* Ticket Perforation Divider */}
        <div className="w-full border-t border-dashed border-[#D4A017]/50 pt-3">
          <p className="mx-auto max-w-xs text-xs text-[#6B5B4E] leading-relaxed font-ethiopic">
            {instruction}
          </p>
        </div>
      </div>
    </div>
  );
}
