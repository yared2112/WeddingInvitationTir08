"use client";

import { useState } from "react";
import { CheckCircle2, HeartHandshake } from "lucide-react";
import { Guest, Lang, RsvpStatus } from "@/src/types/wedding";
import QrEntryPass from "./QrEntryPass";

interface RsvpFormSectionProps {
  guest: Guest;
  lang: Lang;
  copy: {
    rsvpHeading: string;
    rsvpDescription: string;
    attendingYes: string;
    attendingNo: string;
    guestCountLabel: string;
    guestUnit: string;
    wishLabel: string;
    wishPlaceholder: string;
    publishWishCheckbox: string;
    submitRsvpBtn: string;
    submittingBtn: string;
    submitError: string;
    rsvpConfirmedTitle: string;
    rsvpDeclinedMessage: string;
    editRsvpBtn: string;
    qrPassHeading: string;
    qrPassInstruction: string;
    qrGuestsLabel: string;
    qrTableLabel: string;
  };
  onSubmitRsvp: (payload: {
    rsvp_status: RsvpStatus;
    attending_count: number;
    wish: string;
    publishWish: boolean;
  }) => Promise<void>;
}

export default function RsvpFormSection({
  guest,
  lang,
  copy,
  onSubmitRsvp,
}: RsvpFormSectionProps) {
  const [isEditing, setIsEditing] = useState(guest.rsvp_status === "pending");
  const [status, setStatus] = useState<"attending" | "declined">(
    guest.rsvp_status === "declined" ? "declined" : "attending",
  );
  const [count, setCount] = useState<number>(
    Math.min(
      guest.max_guests,
      guest.attending_count > 0 ? guest.attending_count : 1,
    ),
  );
  const [wish, setWish] = useState("");
  const [publishWish, setPublishWish] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError(false);
    try {
      await onSubmitRsvp({
        rsvp_status: status,
        attending_count: status === "attending" ? count : 0,
        wish: wish.trim(),
        publishWish,
      });
      setIsEditing(false);
    } catch {
      setSubmitError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white p-6 sm:p-7 shadow-[0_12px_32px_rgba(212,160,23,0.12)] border border-[#D4A017]/40 space-y-5">
      <div className="text-center space-y-1.5">
        <h2 className="text-2xl font-bold text-[#2B2118] font-ethiopic">
          {copy.rsvpHeading}
        </h2>
        <p className="text-xs sm:text-sm text-[#6B5B4E] font-ethiopic">
          {copy.rsvpDescription}
        </p>
      </div>

      {!isEditing && guest.rsvp_status !== "pending" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#1B6B43]/30 bg-[#1B6B43]/5 p-5 text-center space-y-2">
            {guest.rsvp_status === "attending" ? (
              <>
                <CheckCircle2 className="mx-auto h-9 w-9 text-[#1B6B43]" />
                <p className="text-sm font-bold text-[#1B6B43] font-ethiopic">
                  {copy.rsvpConfirmedTitle}
                </p>
              </>
            ) : (
              <>
                <HeartHandshake className="mx-auto h-9 w-9 text-[#9E1B32]" />
                <p className="text-sm font-medium text-[#2B2118] font-ethiopic">
                  {copy.rsvpDeclinedMessage}
                </p>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="mt-2 inline-block text-xs font-bold text-[#8A6812] underline hover:text-[#2B2118] font-ethiopic"
            >
              {copy.editRsvpBtn}
            </button>
          </div>

          <QrEntryPass
            guest={guest}
            lang={lang}
            heading={copy.qrPassHeading}
            instruction={copy.qrPassInstruction}
            guestsLabel={copy.qrGuestsLabel}
            tableLabel={copy.qrTableLabel}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#9E1B32] font-ethiopic">
              {copy.submitError}
            </p>
          )}

          {/* Attending / Declined Toggle Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setStatus("attending")}
              className={`rounded-xl py-3.5 px-3 text-xs sm:text-sm font-bold border transition font-ethiopic ${
                status === "attending"
                  ? "bg-[#1B6B43] text-white border-[#1B6B43] shadow-md"
                  : "bg-[#FDF6E9] text-[#2B2118] border-[#D4A017]/40 hover:bg-[#D4A017]/15"
              }`}
            >
              {copy.attendingYes}
            </button>

            <button
              type="button"
              onClick={() => setStatus("declined")}
              className={`rounded-xl py-3.5 px-3 text-xs sm:text-sm font-bold border transition font-ethiopic ${
                status === "declined"
                  ? "bg-[#9E1B32] text-white border-[#9E1B32] shadow-md"
                  : "bg-[#FDF6E9] text-[#2B2118] border-[#D4A017]/40 hover:bg-[#D4A017]/15"
              }`}
            >
              {copy.attendingNo}
            </button>
          </div>

          {/* Party Size Selector */}
          {status === "attending" && (
            <div>
              <label className="block text-xs font-bold text-[#2B2118] mb-1.5 font-ethiopic">
                {copy.guestCountLabel} (Max: {guest.max_guests})
              </label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D4A017]/50 bg-[#FDF6E9] p-3 text-sm font-semibold text-[#2B2118] focus:border-[#D4A017] focus:outline-none font-ethiopic"
              >
                {Array.from({ length: guest.max_guests }, (_, i) => i + 1).map(
                  (num) => (
                    <option key={num} value={num}>
                      {num} {copy.guestUnit}
                    </option>
                  ),
                )}
              </select>
            </div>
          )}

          {/* Optional Blessing / Congratulatory Message */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#2B2118] font-ethiopic">
              {copy.wishLabel}
            </label>
            <textarea
              rows={3}
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              placeholder={copy.wishPlaceholder}
              className="w-full rounded-xl border border-[#D4A017]/50 bg-[#FDF6E9] p-3 text-sm text-[#2B2118] placeholder:text-[#8C7B6E] focus:border-[#D4A017] focus:outline-none font-ethiopic"
            />
            {wish.trim().length > 0 && (
              <label className="flex items-center gap-2 text-xs text-[#6B5B4E] cursor-pointer font-ethiopic">
                <input
                  type="checkbox"
                  checked={publishWish}
                  onChange={(e) => setPublishWish(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D4A017] text-[#1B6B43] focus:ring-[#D4A017]"
                />
                <span>{copy.publishWishCheckbox}</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-linear-to-r from-[#D4A017] to-[#B8860B] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(212,160,23,0.35)] transition hover:brightness-105 disabled:opacity-60 font-ethiopic"
          >
            {loading ? copy.submittingBtn : copy.submitRsvpBtn}
          </button>
        </form>
      )}
    </section>
  );
}
