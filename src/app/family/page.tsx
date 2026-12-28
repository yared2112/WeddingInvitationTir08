"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import type { Guest } from "@/src/types/wedding";

type FamilyGuest = Pick<
  Guest,
  | "id"
  | "invite_code"
  | "full_name_am"
  | "full_name_en"
  | "max_guests"
  | "table_number"
  | "rsvp_status"
  | "attending_count"
>;

export default function FamilyPortalPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState<FamilyGuest[]>([]);
  const [familyNames, setFamilyNames] = useState<string[]>([]);
  const [setPasswordMode, setSetPasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );

  const loadGuests = useCallback(async () => {
    const response = await fetch("/api/family/guests", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error ?? "Could not load your assigned guests.");
    setGuests(data.guests ?? []);
    setFamilyNames((data.families ?? []).map((f: { name: string }) => f.name));
    setLoggedIn(true);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const inviteSetup =
        new URLSearchParams(window.location.search).get("set-password") === "1";
      setSetPasswordMode(inviteSetup);
      supabase.auth.getSession().then(({ data }) => {
        if (data.session && !inviteSetup)
          loadGuests().catch((e) => setError(e.message));
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loadGuests, supabase]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) setError(error.message);
    else {
      try {
        await loadGuests();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Access denied.");
      }
    }
    setLoading(false);
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setError(error.message);
    else {
      setSetPasswordMode(false);
      window.history.replaceState({}, "", "/family");
      try {
        await loadGuests();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Access denied.");
      }
    }
    setLoading(false);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setLoggedIn(false);
    setGuests([]);
    setPassword("");
  }

  function share(guest: FamilyGuest, channel: "whatsapp" | "telegram") {
    const link = new URL("/", window.location.origin);
    link.searchParams.set("guest", guest.invite_code);
    const message = `✝ የሰርግ ጥሪ | Wedding Invitation ✝\nለተከበሩ ${guest.full_name_am}\nDear ${guest.full_name_en},\n\nTap to open your personalized invitation:\n${link.toString()}`;
    const href =
      channel === "whatsapp"
        ? `https://wa.me/?text=${encodeURIComponent(message)}`
        : `https://t.me/share/url?url=${encodeURIComponent(link.toString())}&text=${encodeURIComponent(`Wedding invitation for ${guest.full_name_en}`)}`;
    window.open(href, "_blank", "noopener,noreferrer");
    void fetch("/api/family/guests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guest_id: guest.id, channel }),
    });
  }

  return (
    <main className="min-h-screen bg-[#FFFDF8] px-4 py-8 text-[#2B2118]">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-3xl bg-linear-to-r from-[#9E1B32] to-[#7A1224] p-6 text-white shadow-lg">
          <p className="text-xs uppercase tracking-[.2em] text-[#FDE68A]">
            Wedding Invitation
          </p>
          <h1 className="mt-2 text-2xl font-bold">
            Family Representative Portal
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Sign in to view and share only the guests assigned to you.
          </p>
        </header>
        {setPasswordMode ? (
          <form
            onSubmit={savePassword}
            className="mx-auto max-w-md space-y-4 rounded-3xl border border-[#D4A017]/40 bg-white p-6 shadow-sm"
          >
            <h2 className="font-bold">Set your account password</h2>
            <p className="text-sm text-[#6B5B4E]">
              Choose a password to use for future sign-ins.
            </p>
            <input
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border p-3"
            />
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              disabled={loading}
              className="w-full rounded-xl bg-[#9E1B32] p-3 font-bold text-white"
            >
              {loading ? "Saving…" : "Save password"}
            </button>
          </form>
        ) : !loggedIn ? (
          <form
            onSubmit={signIn}
            className="mx-auto max-w-md space-y-4 rounded-3xl border border-[#D4A017]/40 bg-white p-6 shadow-sm"
          >
            <label className="block text-sm font-semibold">
              Email
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            <label className="block text-sm font-semibold">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border p-3"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              disabled={loading}
              className="w-full rounded-xl bg-[#9E1B32] p-3 font-bold text-white"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
            <p className="text-xs text-[#6B5B4E]">
              Family representative accounts are created by the wedding
              administrator. Use the password set after accepting your email
              invitation.
            </p>
          </form>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <p className="text-sm font-bold">Your assigned families</p>
                <p className="text-sm text-[#6B5B4E]">
                  {familyNames.join(", ") || "Individual guest assignments"}
                </p>
              </div>
              <button
                onClick={signOut}
                className="rounded-lg border px-4 py-2 text-sm font-semibold"
              >
                Sign out
              </button>
            </div>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <section className="rounded-3xl bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Your guest list</h2>
                <span className="rounded-full bg-[#FDF6E9] px-3 py-1 text-sm font-bold">
                  {guests.length} guests
                </span>
              </div>
              {guests.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6B5B4E]">
                  No guests have been assigned to your account yet.
                </p>
              ) : (
                <div className="divide-y">
                  {guests.map((g) => (
                    <article
                      key={g.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-bold">{g.full_name_am}</p>
                        <p className="text-sm text-[#6B5B4E]">
                          {g.full_name_en} · {g.rsvp_status} ·{" "}
                          {g.attending_count}/{g.max_guests}
                        </p>
                        {g.table_number && (
                          <p className="text-xs text-[#9E1B32]">
                            Table {g.table_number}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => share(g, "whatsapp")}
                          className="rounded-lg bg-[#25D366] px-3 py-2 text-xs font-bold text-white"
                        >
                          WhatsApp
                        </button>
                        <button
                          onClick={() => share(g, "telegram")}
                          className="rounded-lg bg-[#0088CC] px-3 py-2 text-xs font-bold text-white"
                        >
                          Telegram
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
