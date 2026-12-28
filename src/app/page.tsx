"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import translations from "@/src/data/translations.json";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";
import {
  DEFAULT_GUEST,
  INITIAL_BLESSINGS,
} from "@/src/data/mockGuests";
import { Guest, Blessing, Lang, RsvpStatus } from "@/src/types/wedding";

import Envelope3D from "@/src/components/envelope/Envelope3D";
import TopControlBar from "@/src/components/layout/TopControlBar";
import TibebDivider from "@/src/components/layout/TibebDivider";
import HeroSection from "@/src/components/sections/HeroSection";
import SeatingBadge from "@/src/components/sections/SeatingBadge";
import CountdownSection from "@/src/components/sections/CountdownSection";
import ScheduleSection from "@/src/components/sections/ScheduleSection";
import PhotoGallery from "@/src/components/sections/PhotoGallery";
import RsvpFormSection from "@/src/components/sections/RsvpFormSection";
import BlessingWall from "@/src/components/sections/BlessingWall";

function InvitationExperience() {
  const searchParams = useSearchParams();
  const guestCode = searchParams.get("guest")?.trim() || "";

  const [lang, setLang] = useState<Lang>("am");
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [guest, setGuest] = useState<Guest>(
    DEFAULT_GUEST,
  );
  const [guestError, setGuestError] = useState(false);
  const [blessings, setBlessings] = useState<Blessing[]>(INITIAL_BLESSINGS);

  // Hydrate Guest & Blessings from Supabase if configured
  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const query = guestCode ? `?guest=${encodeURIComponent(guestCode)}` : "";
        const response = await fetch(`/api/invitation${query}`, {
          cache: "no-store",
        });
        if (!active) return;

        if (!response.ok) {
          setGuestError(true);
          return;
        }

        const data = (await response.json()) as {
          guest: Guest;
          blessings: Blessing[];
        };
        setGuest(data.guest);
        setBlessings(data.blessings);
        setGuestError(false);
      } catch {
        if (active) setGuestError(true);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [guestCode]);

  // Audio Playback Handlers
  const startAudio = () => {
    if (!audioRef.current) return;
    audioRef.current.volume = 0.65;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  // RSVP Submission Handler
  const handleRsvpSubmit = async (payload: {
    rsvp_status: RsvpStatus;
    attending_count: number;
    wish: string;
    publishWish: boolean;
  }) => {
    const authorName = lang === "am" ? guest.full_name_am : guest.full_name_en;

    const response = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invite_code: guest.invite_code,
        rsvp_status: payload.rsvp_status,
        attending_count: payload.attending_count,
        wish: payload.wish,
        publishWish: payload.publishWish,
        author_name: authorName,
      }),
    });

    if (!response.ok) {
      throw new Error("RSVP submission failed");
    }

    setGuest((prev) => ({
      ...prev,
      rsvp_status: payload.rsvp_status,
      attending_count: payload.attending_count,
    }));

    if (payload.wish && payload.publishWish) {
      setBlessings((prev) => [
        {
          id: `local-${Date.now()}`,
          author_name: authorName,
          message: payload.wish,
          is_approved: true,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const t = translations[lang];
  const currentGuestName =
    lang === "am" ? guest.full_name_am : guest.full_name_en;

  if (guestError) {
    return (
      <main
        lang="am"
        className="invitation-shell invitation-shell--am flex min-h-screen items-center justify-center px-6 text-center"
      >
        <section className="invitation-shell__gate">
          <p role="alert" className="font-ethiopic">
            {t.invalidInviteMessage}
          </p>
        </section>
      </main>
    );
  }

  return (
    <main
      lang={lang}
      className={`invitation-shell invitation-shell--${lang} min-h-screen pb-24`}
    >
      <audio ref={audioRef} src={WEDDING_CONFIG.audioSrc} loop preload="auto" />

      {/* 3D Clickable Wax-Seal Envelope */}
      <Envelope3D
        lang={lang}
        isOpen={envelopeOpen}
        guestName={currentGuestName}
        tapPrompt={t.envelopeTapPrompt}
        invitedPrefix={t.invitedPrefix}
        onTriggerAudio={startAudio}
        onComplete={() => setEnvelopeOpen(true)}
      />
      {/* Sticky Top Control Bar */}
      <div
        className={`invitation-shell__layout invitation-content ${lang === "en" ? "english-typography" : ""}`}
      >
      <TopControlBar
        lang={lang}
        onToggleLang={() => setLang(lang === "am" ? "en" : "am")}
        isPlaying={isPlaying}
        onToggleAudio={toggleAudio}
        musicOnLabel={t.musicOn}
        musicOffLabel={t.musicOff}
        langSwitchLabel={t.langSwitchLabel}
      />

      {/* Main Invitation Body */}
      <div className="invitation-content mx-auto max-w-xl space-y-7 px-4 pt-8 sm:space-y-10">
        <HeroSection
          lang={lang}
          guestName={currentGuestName}
          orthodoxBlessing={t.orthodoxBlessing}
          invitedPrefix={t.invitedPrefix}
          invitationHeading={t.invitationHeading}
          invitationSubtitle={t.invitationSubtitle}
          isVisible={envelopeOpen}
        />

        {/* Optional Table Number Badge (Automatically hidden if null/empty) */}
        <SeatingBadge
          tableNumber={guest.table_number}
          title={t.tableBadgeTitle}
        />

        <TibebDivider />

        <CountdownSection
          lang={lang}
          heading={t.countdownHeading}
          addCalendarBtn={t.addCalendarBtn}
          labels={{
            days: t.days,
            hours: t.hours,
            minutes: t.minutes,
            seconds: t.seconds,
          }}
        />

        <TibebDivider />

        <ScheduleSection
          lang={lang}
          heading={t.scheduleHeading}
        />

        <TibebDivider />

        <PhotoGallery heading={t.galleryHeading} />

        <TibebDivider />

        <RsvpFormSection
          key={`${guest.invite_code}-${guest.rsvp_status}-${guest.attending_count}-${guest.max_guests}`}
          guest={guest}
          lang={lang}
          copy={t}
          onSubmitRsvp={handleRsvpSubmit}
        />

        <TibebDivider />

        <BlessingWall
          blessings={blessings}
          heading={t.blessingWallHeading}
          emptyText={t.blessingWallEmpty}
          lang={lang}
        />
      </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <main
          lang="am"
          className="invitation-shell invitation-shell--am flex min-h-screen items-center justify-center px-6 text-center"
        >
          <section
            role="status"
            className="invitation-shell__gate"
          >
            <p className="font-ethiopic text-sm text-[#8c6d1f]">የሰርግ ግብዣ</p>
            <h1 className="mt-2 text-2xl font-bold">Wedding Invitation</h1>
            <p className="mt-3 text-sm text-[#6b5b4e]">Please wait while your invitation opens.</p>
          </section>
        </main>
      }
    >
      <InvitationExperience />
    </Suspense>
  );
}
