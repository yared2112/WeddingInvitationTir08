"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { Html5Qrcode } from "html5-qrcode";
import {
  QrCode,
  Users,
  CheckCircle2,
  Search,
  Lock,
  Armchair,
  UserCheck,
  AlertCircle,
  Camera,
  CameraOff,
  MessageCircle,
  Send,
} from "lucide-react";
import { Guest } from "@/src/types/wedding";

type AdminGuest = Guest & {
  checked_in?: boolean;
  checked_in_at?: string | null;
};

type SharePlatform = "telegram" | "whatsapp";

function buildShareHref(
  platform: SharePlatform,
  origin: string,
  guest: AdminGuest,
) {
  if (!origin) return undefined;

  const inviteUrl = new URL("/", origin);
  inviteUrl.searchParams.set("guest", guest.invite_code);

  const shareMessage = [
    "✝ የሰርግ ጥሪ | Wedding Invitation ✝",
    "",
    `ለተከበሩ ${guest.full_name_am}`,
    `Dear ${guest.full_name_en},`,
    "",
    "የግል የሰርግ ጥሪ ካርድዎን ለመክፈት ከታች ያለውን ሊንክ ይጫኑ:",
    "Tap the link below to open your personalized invitation:",
    inviteUrl.toString(),
  ].join("\n");

  if (platform === "telegram") {
    const telegramUrl = new URL("https://t.me/share/url");
    telegramUrl.searchParams.set("url", inviteUrl.toString());
    telegramUrl.searchParams.set(
      "text",
      `✝ የሰርግ ጥሪ | Wedding Invitation ✝\nለተከበሩ ${guest.full_name_am} / Dear ${guest.full_name_en}`,
    );
    return telegramUrl.toString();
  }

  const whatsappUrl = new URL("https://wa.me/");
  whatsappUrl.searchParams.set("text", shareMessage);
  return whatsappUrl.toString();
}

export default function AdminScannerPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);

  const [guests, setGuests] = useState<AdminGuest[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [scannerActive, setScannerActive] = useState(false);
  const [scannedGuest, setScannedGuest] = useState<AdminGuest | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [siteOrigin, setSiteOrigin] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      setSiteOrigin(window.location.origin),
    );
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Load all guests from Supabase (or fallback mock data)

  const fetchGuests = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/guests", {
        headers: { "x-admin-pin": pinInput },
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Unable to load guest list.");
      const data = (await response.json()) as { guests: AdminGuest[] };
      setGuests(data.guests);
    } catch {
      setScanError(
        "Unable to load the guest list. Please refresh and try again.",
      );
    }
  }, [pinInput]);

  const handleUnlock = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPinLoading(true);
    setPinError(false);

    try {
      const response = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput, action: "verify" }),
      });

      if (!response.ok) {
        setPinError(true);
        return;
      }

      setUnlocked(true);
      await fetchGuests();
    } catch {
      setPinError(true);
    } finally {
      setPinLoading(false);
    }
  };

  const handleDecodedQr = useCallback(
    (rawText: string) => {
      try {
        const parsed = JSON.parse(rawText) as { code?: string };
        const code = (parsed.code || "").trim().toLowerCase();
        const found = guests.find((g) => g.invite_code.toLowerCase() === code);

        if (found) {
          setScannedGuest(found);
          setScanError(null);
          setScannerActive(false);
        } else {
          setScanError(`Guest code "${code}" not found in roster.`);
        }
      } catch {
        const cleanCode = rawText.trim().toLowerCase();
        const found = guests.find(
          (g) => g.invite_code.toLowerCase() === cleanCode,
        );
        if (found) {
          setScannedGuest(found);
          setScanError(null);
          setScannerActive(false);
        } else {
          setScanError(`Unrecognized QR code or invite ID: "${rawText}".`);
        }
      }
    },
    [guests],
  );

  // Start / Stop Camera QR Scanner

  useEffect(() => {
    let isMounted = true;

    async function initScanner() {
      if (!scannerActive) return;
      setScanError(null);

      try {
        const { Html5Qrcode: Html5QrcodeClass } = await import("html5-qrcode");
        if (!isMounted) return;

        const html5Qr = new Html5QrcodeClass("qr-reader-box");
        scannerRef.current = html5Qr;

        await html5Qr.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 230, height: 230 } },
          (decodedText: string) => {
            handleDecodedQr(decodedText);
          },
          () => {},
        );
      } catch {
        if (isMounted) {
          setScanError(
            "Unable to access camera. Check browser permissions or enter the Pass ID below.",
          );
          setScannerActive(false);
        }
      }
    }

    initScanner();

    return () => {
      isMounted = false;
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [scannerActive, handleDecodedQr]);

  const handleCheckIn = async (guest: AdminGuest) => {
    const nowIso = new Date().toISOString();
    const confirmedCount =
      guest.attending_count > 0 ? guest.attending_count : 1;

    try {
      const response = await fetch("/api/admin/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pin: pinInput,
          invite_code: guest.invite_code,
          attending_count: confirmedCount,
        }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setScanError(result?.error ?? "Unable to check in guest.");
        return;
      }
    } catch {
      setScanError("Unable to reach the check-in service. Please try again.");
      return;
    }

    setGuests((prev) =>
      prev.map((g) =>
        g.invite_code === guest.invite_code
          ? {
              ...g,
              checked_in: true,
              checked_in_at: nowIso,
              rsvp_status: "attending",
              attending_count: confirmedCount,
            }
          : g,
      ),
    );
    setScannedGuest((prev) =>
      prev
        ? {
            ...prev,
            checked_in: true,
            checked_in_at: nowIso,
            rsvp_status: "attending",
            attending_count: confirmedCount,
          }
        : null,
    );
  };

  // PIN Gatekeeper View
  if (!unlocked) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FFFDF8] px-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-xl border-2 border-[#D4A017]/50 text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#9E1B32] text-[#FDE68A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-[#2B2118]">
            User & Admin Portal
          </h1>
          <p className="text-xs text-[#6B5B4E]">
            Enter the event PIN to view live RSVPs and scan guest entry passes.
          </p>
          <input
            type="password"
            inputMode="text"
            maxLength={64}
            required
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter PIN"
            className="w-full rounded-xl border border-[#D4A017]/50 bg-[#FDF6E9] p-3 text-center text-lg font-bold tracking-widest focus:outline-none"
          />
          {pinError && (
            <p className="text-xs font-semibold text-[#9E1B32]">
              Incorrect PIN. Please try again.
            </p>
          )}
          <button
            type="submit"
            disabled={pinLoading}
            className="w-full rounded-xl bg-linear-to-r from-[#9E1B32] to-[#7A1224] py-3 text-sm font-bold text-white shadow-md"
          >
            {pinLoading ? "Checking…" : "Unlock Dashboard"}
          </button>
        </form>
      </main>
    );
  }

  // Live Headcount Calculations
  const attendingGuests = guests.filter((g) => g.rsvp_status === "attending");
  const totalConfirmedSeats = attendingGuests.reduce(
    (sum, g) => sum + (g.attending_count || 0),
    0,
  );
  const totalCheckedInSeats = guests
    .filter((g) => g.checked_in)
    .reduce((sum, g) => sum + (g.attending_count || 1), 0);
  const declinedCount = guests.filter(
    (g) => g.rsvp_status === "declined",
  ).length;

  const filteredGuests = guests.filter((g) => {
    const q = searchQuery.toLowerCase();
    return (
      g.full_name_en.toLowerCase().includes(q) ||
      g.full_name_am.includes(searchQuery) ||
      g.invite_code.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-screen bg-[#FFFDF8] pb-20 text-[#2B2118]">
      {/* Top Royal Crimson Header */}
      <header className="bg-linear-to-r from-[#9E1B32] to-[#7A1224] px-4 py-5 text-white shadow-md border-b-2 border-[#D4A017]">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#FDE68A]">
              Venue Check-In & RSVP Live
            </h1>
            <p className="text-xs text-white/85">
              Real-time guest headcounts & QR pass scanner
            </p>
          </div>
          <button
            type="button"
            onClick={fetchGuests}
            className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
          >
            Refresh
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 pt-6 space-y-6">
        {/* Live Headcount Summary Cards */}
        <section className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-[#D4A017]/40">
            <p className="text-[11px] font-bold uppercase text-[#6B5B4E]">
              RSVP Confirmed
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#1B6B43]">
              {totalConfirmedSeats}
            </p>
            <p className="text-[11px] text-[#6B5B4E]">
              {attendingGuests.length} invites
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-[#D4A017]/40">
            <p className="text-[11px] font-bold uppercase text-[#6B5B4E]">
              Checked In
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#9E1B32]">
              {totalCheckedInSeats}
            </p>
            <p className="text-[11px] text-[#6B5B4E]">At venue</p>
          </div>

          <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-[#D4A017]/40">
            <p className="text-[11px] font-bold uppercase text-[#6B5B4E]">
              Declined
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#6B5B4E]">
              {declinedCount}
            </p>
            <p className="text-[11px] text-[#6B5B4E]">Invites</p>
          </div>
        </section>

        {/* Camera QR Scanner & Manual Code Box */}
        <section className="rounded-3xl bg-white p-5 shadow-md border border-[#D4A017]/40 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[#2B2118]">
              <QrCode className="h-5 w-5 text-[#9E1B32]" />
              <span>Scan Guest QR Pass</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setScannedGuest(null);
                setScannerActive((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm ${
                scannerActive ? "bg-[#2B2118]" : "bg-[#9E1B32]"
              }`}
            >
              {scannerActive ? (
                <>
                  <CameraOff className="h-4 w-4" /> Stop Camera
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4" /> Open Camera
                </>
              )}
            </button>
          </div>

          {scannerActive && (
            <div
              id="qr-reader-box"
              className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl border-2 border-[#D4A017]"
            />
          )}

          {/* Quick Pass ID Manual Entry */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (manualCode.trim()) {
                handleDecodedQr(manualCode.trim());
                setManualCode("");
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Or type Pass ID (e.g., 65bb4e14111fc3d750689b0200907214)..."
              className="flex-1 rounded-xl border border-[#D4A017]/40 bg-[#FDF6E9] px-3.5 py-2 text-xs font-mono focus:border-[#D4A017] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#D4A017] px-4 py-2 text-xs font-bold text-white hover:brightness-105"
            >
              Verify
            </button>
          </form>

          {scanError && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-[#9E1B32]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{scanError}</span>
            </div>
          )}

          {/* Scanned Guest Verification Card */}
          {scannedGuest && (
            <div className="rounded-2xl border-2 border-[#1B6B43] bg-[#1B6B43]/5 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block rounded-full bg-[#1B6B43] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    Valid Entry Pass
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-[#2B2118] font-ethiopic">
                    {scannedGuest.full_name_am}
                  </h3>
                  <p className="text-sm font-medium text-[#6B5B4E]">
                    {scannedGuest.full_name_en}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-[#8A6812]">
                  #{scannedGuest.invite_code.toUpperCase()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#1B6B43] border border-[#1B6B43]/30">
                  <Users className="h-3.5 w-3.5" />
                  Party Size:{" "}
                  {scannedGuest.attending_count || scannedGuest.max_guests}
                </span>

                {scannedGuest.table_number && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDF6E9] px-3 py-1 text-xs font-bold text-[#9E1B32] border border-[#D4A017]/50 font-ethiopic">
                    <Armchair className="h-3.5 w-3.5 text-[#D4A017]" />
                    {scannedGuest.table_number}
                  </span>
                )}
              </div>

              {scannedGuest.checked_in ? (
                <div className="flex items-center justify-center gap-2 rounded-xl bg-[#1B6B43]/15 py-2.5 text-xs font-bold text-[#1B6B43]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Already Checked In</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCheckIn(scannedGuest)}
                  className="w-full rounded-xl bg-[#1B6B43] py-3 text-sm font-bold text-white shadow-md hover:brightness-110"
                >
                  Confirm & Check In Guest
                </button>
              )}
            </div>
          )}
        </section>

        {/* Searchable Guest List & Manual Check-In */}
        <section className="rounded-3xl bg-white p-5 shadow-sm border border-[#D4A017]/35 space-y-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#6B5B4E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest name (Amharic / English) or code..."
              className="w-full rounded-xl border border-[#D4A017]/40 bg-[#FDF6E9] py-2.5 pl-10 pr-4 text-sm focus:border-[#D4A017] focus:outline-none font-ethiopic"
            />
          </div>

          <div className="divide-y divide-[#D4A017]/20">
            {filteredGuests.map((g) => (
              <div
                key={g.invite_code}
                className="flex items-center justify-between py-3 gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#2B2118] font-ethiopic">
                    {g.full_name_am} ({g.full_name_en})
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B5B4E] mt-0.5">
                    <span className="font-mono">{g.invite_code}</span>
                    <span>•</span>
                    <span
                      className={`font-semibold ${
                        g.rsvp_status === "attending"
                          ? "text-[#1B6B43]"
                          : g.rsvp_status === "declined"
                            ? "text-[#9E1B32]"
                            : "text-[#8A6812]"
                      }`}
                    >
                      {g.rsvp_status.toUpperCase()} ({g.attending_count}/
                      {g.max_guests})
                    </span>
                    {g.table_number && (
                      <>
                        <span>•</span>
                        <span className="text-[#9E1B32] font-medium font-ethiopic">
                          {g.table_number}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <div className="flex gap-1.5">
                    <a
                      href={buildShareHref("telegram", siteOrigin, g)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-disabled={!siteOrigin}
                      aria-label={`Send ${g.full_name_en}'s invitation via Telegram`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0088CC] px-2 py-1 text-[10px] font-bold text-white hover:brightness-110"
                    >
                      <Send className="h-3 w-3" />
                      Telegram
                    </a>
                    <a
                      href={buildShareHref("whatsapp", siteOrigin, g)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-disabled={!siteOrigin}
                      aria-label={`Send ${g.full_name_en}'s invitation via WhatsApp`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2 py-1 text-[10px] font-bold text-white hover:brightness-110"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp
                    </a>
                  </div>

                  {g.checked_in ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#1B6B43]/15 px-3 py-1 text-xs font-bold text-[#1B6B43]">
                      <UserCheck className="h-3.5 w-3.5" /> In
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCheckIn(g)}
                      className="rounded-xl border border-[#D4A017] bg-[#FDF6E9] px-3 py-1.5 text-xs font-bold text-[#8A6812] hover:bg-[#D4A017] hover:text-white transition"
                    >
                      Check In
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
