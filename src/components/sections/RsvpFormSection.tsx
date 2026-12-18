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
  const [publishWish, setPublishWish] = useState(false);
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
          <div role="status" aria-live="polite" className="rounded-2xl border border-[#b9914c]/45 bg-[#fffaf0] p-5 text-center space-y-2">
            {guest.rsvp_status === "attending" ? (
              <>
                <CheckCircle2 className="mx-auto h-9 w-9 text-[#4c6a50]" />
                <p className="text-sm font-bold text-[#342018] font-ethiopic">
                  {copy.rsvpConfirmedTitle}
                </p>
              </>
            ) : (
              <>
                <HeartHandshake className="mx-auto h-9 w-9 text-[#765e51]" />
                <p className="text-sm font-medium text-[#342018] font-ethiopic">
                  {copy.rsvpDeclinedMessage}
                </p>
              </>
            )}

            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="mt-2 inline-block text-sm font-semibold text-[#5a4031] underline decoration-[#b9914c]/60 underline-offset-4 hover:text-[#2B2118] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32] font-ethiopic"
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
        <form onSubmit={handleSubmit} className="space-y-5" aria-busy={loading}>
          {submitError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#9E1B32] font-ethiopic">
              {copy.submitError}
            </p>
          )}

          {/* Attending / Declined Toggle Buttons */}
          <fieldset className="grid grid-cols-2 gap-3">
            <legend className="sr-only">{copy.rsvpHeading}</legend>
            <button
              type="button"
              aria-pressed={status === "attending"}
              disabled={loading}
              onClick={() => setStatus("attending")}
              className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-semibold transition font-ethiopic focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32] disabled:cursor-not-allowed disabled:opacity-70 ${
                status === "attending"
                  ? "border-[#9a7137] bg-[#342018] text-white"
                  : "border-[#b9914c]/60 bg-[#fffdf8] text-[#342018] hover:bg-[#f7efdf]"
              }`}
            >
              {copy.attendingYes}
            </button>

            <button
              type="button"
              aria-pressed={status === "declined"}
              disabled={loading}
              onClick={() => setStatus("declined")}
              className={`min-h-12 rounded-xl border px-3 py-3 text-sm font-semibold transition font-ethiopic focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e1b32] disabled:cursor-not-allowed disabled:opacity-70 ${
                status === "declined"
                  ? "border-[#9a7137] bg-[#342018] text-white"
                  : "border-[#b9914c]/60 bg-[#fffdf8] text-[#342018] hover:bg-[#f7efdf]"
              }`}
            >
              {copy.attendingNo}
            </button>
          </fieldset>

          {/* Party Size Selector */}
          {status === "attending" && (
            <div>
              <label htmlFor="rsvp-guest-count" className="mb-2 block text-sm font-semibold text-[#342018] font-ethiopic">
                {copy.guestCountLabel} (Max: {guest.max_guests})
              </label>
              <select
                id="rsvp-guest-count"
                value={count}
                disabled={loading}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#b9914c]/60 bg-[#fffdf8] p-3.5 text-base text-[#342018] focus:border-[#80592d] focus:outline-none focus:ring-2 focus:ring-[#b9914c]/30 font-ethiopic"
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
            <label htmlFor="rsvp-wish" className="block text-sm font-semibold text-[#342018] font-ethiopic">
              {copy.wishLabel}
            </label>
            <textarea
              id="rsvp-wish"
              rows={4}
              value={wish}
              disabled={loading}
              onChange={(e) => setWish(e.target.value)}
              placeholder={copy.wishPlaceholder}
              className="w-full rounded-xl border border-[#b9914c]/60 bg-[#fffdf8] p-3.5 text-base leading-relaxed text-[#342018] placeholder:text-[#75665b] focus:border-[#80592d] focus:outline-none focus:ring-2 focus:ring-[#b9914c]/30 font-ethiopic"
            />
            {wish.trim().length > 0 && (
              <label className="flex items-center gap-2 text-xs text-[#6B5B4E] cursor-pointer font-ethiopic">
                <input
                  type="checkbox"
                  checked={publishWish}
                  disabled={loading}
                  onChange={(e) => setPublishWish(e.target.checked)}
                  className="h-4 w-4 rounded border-[#9a7137] accent-[#342018] focus:ring-2 focus:ring-[#b9914c]"
                />
                <span>{copy.publishWishCheckbox}</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl border border-[#342018] bg-[#342018] py-3.5 text-base font-semibold text-white transition hover:bg-[#49342a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b9914c] disabled:cursor-wait disabled:opacity-70 font-ethiopic"
          >
            <span role="status" aria-live="polite">
              {loading ? copy.submittingBtn : copy.submitRsvpBtn}
            </span>
          </button>
        </form>
      )}
    </section>
  );
}
