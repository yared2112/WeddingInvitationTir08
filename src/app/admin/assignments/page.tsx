"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createBrowserClient } from "@supabase/ssr";

type Family = {
  id: string;
  name: string;
  side: "bride" | "groom" | "both";
  notes?: string | null;
};
type GuestRow = {
  id: string;
  invite_code: string;
  full_name_am: string;
  full_name_en: string;
};
type Rep = {
  user_id: string;
  full_name: string | null;
  role: string;
  active: boolean;
};
type Data = {
  families: Family[];
  guests: GuestRow[];
  reps: Rep[];
  familyMembers: { family_id: string; user_id: string }[];
  familyGuests: { family_id: string; guest_id: string }[];
  individualAssignments: { guest_id: string; assigned_to: string }[];
};

export default function GuestAssignmentsAdminPage() {
  const [data, setData] = useState<Data | null>(null);
  const [email, setEmail] = useState("");
  const [repName, setRepName] = useState("");
  const [familyName, setFamilyName] = useState("");
  const [side, setSide] = useState<Family["side"]>("bride");
  const [familyId, setFamilyId] = useState("");
  const [guestId, setGuestId] = useState("");
  const [repId, setRepId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const supabase = useMemo(
    () =>
      createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      ),
    [],
  );

  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/assignments", {
      cache: "no-store",
    });
    const json = await response.json();
    if (!response.ok)
      throw new Error(json.error ?? "Unable to load dashboard.");
    setData(json);
    if (!familyId && json.families[0]) setFamilyId(json.families[0].id);
    if (!guestId && json.guests[0]) setGuestId(json.guests[0].id);
  }, [familyId, guestId]);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: session }) => {
      if (session.session) refresh().catch((e) => setMessage(e.message));
    });
  }, [refresh, supabase.auth]);

  async function action(body: Record<string, string>) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Action failed.");
      setMessage("Saved successfully.");
      await refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }
  async function signIn(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    if (error) setMessage(error.message);
    else {
      try {
        await refresh();
      } catch (err) {
        setMessage(
          err instanceof Error
            ? err.message
            : "Unable to open admin dashboard.",
        );
      }
    }
    setBusy(false);
  }
  async function createFamily(e: FormEvent) {
    e.preventDefault();
    await action({ action: "create_family", name: familyName, side });
    setFamilyName("");
  }
  async function inviteRep(e: FormEvent) {
    e.preventDefault();
    await action({
      action: "invite_family_rep",
      email,
      full_name: repName,
      family_id: familyId,
    });
    setEmail("");
    setRepName("");
  }

  return (
    <main className="min-h-screen bg-[#FFFDF8] px-4 py-8 text-[#2B2118]">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-3xl bg-linear-to-r from-[#9E1B32] to-[#7A1224] p-6 text-white">
          <p className="text-xs uppercase tracking-widest text-[#FDE68A]">
            Wedding administration
          </p>
          <h1 className="mt-2 text-2xl font-bold">
            Guest & Family Assignments
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Create family lists, invite representatives by email, and assign
            individual guests.
          </p>
        </header>
        {message && (
          <p role="status" className="rounded-xl bg-white p-3 text-sm">
            {message}
          </p>
        )}
        {!data ? (
          <form
            onSubmit={signIn}
            className="mx-auto max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-sm"
          >
            <h2 className="font-bold">Administrator sign in</h2>
            <input
              required
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full rounded-lg border p-3"
            />
            <input
              required
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border p-3"
            />
            <button
              disabled={busy}
              className="rounded-lg bg-[#9E1B32] px-4 py-3 font-bold text-white"
            >
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        ) : (
          <>
            <section className="grid gap-5 md:grid-cols-2">
              <form
                onSubmit={createFamily}
                className="space-y-3 rounded-2xl bg-white p-5 shadow-sm"
              >
                <h2 className="font-bold">1. Create a family list</h2>
                <input
                  required
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  placeholder="Family name"
                  className="w-full rounded-lg border p-3"
                />
                <select
                  value={side}
                  onChange={(e) => setSide(e.target.value as Family["side"])}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="bride">Bride&apos;s side</option>
                  <option value="groom">Groom&apos;s side</option>
                  <option value="both">Both sides</option>
                </select>
                <button
                  disabled={busy}
                  className="rounded-lg bg-[#9E1B32] px-4 py-3 font-bold text-white"
                >
                  Create family
                </button>
              </form>
              <form
                onSubmit={inviteRep}
                className="space-y-3 rounded-2xl bg-white p-5 shadow-sm"
              >
                <h2 className="font-bold">2. Invite a family representative</h2>
                <input
                  required
                  type="text"
                  value={repName}
                  onChange={(e) => setRepName(e.target.value)}
                  placeholder="Representative name"
                  className="w-full rounded-lg border p-3"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full rounded-lg border p-3"
                />
                <select
                  required
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose family</option>
                  {data.families.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} · {f.side}
                    </option>
                  ))}
                </select>
                <button
                  disabled={busy || !familyId}
                  className="rounded-lg bg-[#9E1B32] px-4 py-3 font-bold text-white"
                >
                  Send email invitation
                </button>
                <p className="text-xs text-[#6B5B4E]">
                  The invitation is sent through Supabase Auth. The account is
                  activated and added to the selected family.
                </p>
              </form>
            </section>
            <section className="grid gap-5 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
                <h2 className="font-bold">
                  3. Assign a guest to a family list
                </h2>
                <select
                  value={familyId}
                  onChange={(e) => setFamilyId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose family</option>
                  {data.families.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
                <select
                  value={guestId}
                  onChange={(e) => setGuestId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose guest</option>
                  {data.guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.full_name_en} / {g.full_name_am}
                    </option>
                  ))}
                </select>
                <button
                  disabled={busy || !familyId || !guestId}
                  onClick={() =>
                    action({
                      action: "assign_family_guest",
                      family_id: familyId,
                      guest_id: guestId,
                    })
                  }
                  className="rounded-lg bg-[#D4A017] px-4 py-3 font-bold text-white"
                >
                  Add guest to family
                </button>
              </div>
              <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
                <h2 className="font-bold">4. Assign an individual guest</h2>
                <select
                  value={repId}
                  onChange={(e) => setRepId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose active representative</option>
                  {data.reps
                    .filter((r) => r.active)
                    .map((r) => (
                      <option key={r.user_id} value={r.user_id}>
                        {r.full_name || r.user_id}
                      </option>
                    ))}
                </select>
                <select
                  value={guestId}
                  onChange={(e) => setGuestId(e.target.value)}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="">Choose guest</option>
                  {data.guests.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.full_name_en} / {g.full_name_am}
                    </option>
                  ))}
                </select>
                <button
                  disabled={busy || !repId || !guestId}
                  onClick={() =>
                    action({
                      action: "assign_individual",
                      user_id: repId,
                      guest_id: guestId,
                    })
                  }
                  className="rounded-lg bg-[#D4A017] px-4 py-3 font-bold text-white"
                >
                  Assign individual guest
                </button>
              </div>
            </section>
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-bold">Current assignments</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-sm font-semibold">
                    Families ({data.families.length})
                  </h3>
                  {data.families.map((f) => (
                    <div key={f.id} className="border-b py-2 text-sm">
                      <b>{f.name}</b>
                      <span className="ml-2 text-[#6B5B4E]">
                        {f.side} ·{" "}
                        {
                          data.familyGuests.filter((x) => x.family_id === f.id)
                            .length
                        }{" "}
                        guests ·{" "}
                        {
                          data.familyMembers.filter((x) => x.family_id === f.id)
                            .length
                        }{" "}
                        reps
                      </span>
                    </div>
                  ))}
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-semibold">
                    Representatives ({data.reps.length})
                  </h3>
                  {data.reps.map((r) => (
                    <div key={r.user_id} className="border-b py-2 text-sm">
                      {r.full_name || r.user_id}
                      <span className="ml-2 text-[#6B5B4E]">
                        {r.active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
