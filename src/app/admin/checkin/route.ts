import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const { pin, invite_code, attending_count, action } = await request.json();
    const expectedPin =
      process.env.ADMIN_PIN ||
      (process.env.NODE_ENV === "development" ? "2019" : "");

    if (!expectedPin) {
      return NextResponse.json(
        { error: "ADMIN_PIN is not configured." },
        { status: 503 },
      );
    }

    if (pin !== expectedPin) {
      return NextResponse.json({ error: "Unauthorized PIN" }, { status: 401 });
    }

    if (action === "verify") {
      return NextResponse.json({ ok: true });
    }

    if (typeof invite_code !== "string" || !invite_code.trim()) {
      return NextResponse.json({ error: "Missing invite code." }, { status: 400 });
    }

    if (!supabaseAdmin) {
      if (process.env.NODE_ENV === "development") {
        return NextResponse.json({ ok: true, mode: "local-mock" });
      }
      return NextResponse.json(
        { error: "Guest database is not configured." },
        { status: 503 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("guests")
      .update({
        checked_in: true,
        checked_in_at: new Date().toISOString(),
        rsvp_status: "attending",
        attending_count: attending_count > 0 ? attending_count : 1,
      })
      .eq("invite_code", invite_code)
      .select("invite_code, rsvp_status, attending_count, checked_in, checked_in_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, guest: data });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
