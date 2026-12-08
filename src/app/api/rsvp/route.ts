import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid RSVP request." }, { status: 400 });
    }

    const {
      invite_code,
      rsvp_status,
      attending_count,
      wish,
      publishWish,
      author_name,
    } = body;

    if (typeof invite_code !== "string" || !invite_code.trim()) {
      return NextResponse.json({ error: "Missing invite code." }, { status: 400 });
    }
    if (rsvp_status !== "attending" && rsvp_status !== "declined") {
      return NextResponse.json({ error: "Invalid RSVP status." }, { status: 400 });
    }
    if (
      rsvp_status === "attending" &&
      (!Number.isInteger(attending_count) || attending_count < 1)
    ) {
      return NextResponse.json({ error: "Invalid guest count." }, { status: 400 });
    }
    if (wish !== undefined && typeof wish !== "string") {
      return NextResponse.json({ error: "Invalid blessing text." }, { status: 400 });
    }
    if (typeof wish === "string" && wish.length > 1000) {
      return NextResponse.json({ error: "Blessing is too long." }, { status: 400 });
    }
    if (publishWish !== undefined && typeof publishWish !== "boolean") {
      return NextResponse.json({ error: "Invalid blessing setting." }, { status: 400 });
    }
    if (
      author_name !== undefined &&
      (typeof author_name !== "string" || author_name.length > 120)
    ) {
      return NextResponse.json({ error: "Invalid guest name." }, { status: 400 });
    }

    if (
      process.env.NODE_ENV === "development" &&
      invite_code.trim() === "local-rsvp-test"
    ) {
      return NextResponse.json({ ok: true, mode: "local-mock" });
    }

    if (!supabaseAdmin) {
      // Local fallback mode when Supabase env vars are not configured yet
      if (process.env.NODE_ENV === "development") {
        return NextResponse.json({ ok: true, mode: "local-mock" });
      }
      return NextResponse.json(
        { error: "Guest database is not configured." },
        { status: 503 },
      );
    }

    const { data: guest, error: lookupError } = await supabaseAdmin
      .from("guests")
      .select("id, max_guests, full_name_am, full_name_en")
      .eq("invite_code", invite_code.trim())
      .single();

    if (lookupError || !guest) {
      return NextResponse.json({ error: "Invitation not found." }, { status: 404 });
    }
    if (rsvp_status === "attending" && attending_count > guest.max_guests) {
      return NextResponse.json(
        { error: "Guest count exceeds the invitation limit." },
        { status: 400 },
      );
    }

    const { data: updatedGuest, error: guestError } = await supabaseAdmin
      .from("guests")
      .update({
        rsvp_status,
        attending_count: rsvp_status === "declined" ? 0 : attending_count,
        updated_at: new Date().toISOString(),
      })
      .eq("invite_code", invite_code.trim())
      .select("id")
      .single();

    if (guestError) {
      return NextResponse.json({ error: guestError.message }, { status: 400 });
    }

    if (wish && publishWish) {
      await supabaseAdmin.from("blessings").insert({
        guest_id: updatedGuest?.id ?? null,
        author_name:
          author_name === guest.full_name_am || author_name === guest.full_name_en
            ? author_name
            : guest.full_name_en,
        message: wish,
        is_approved: true,
      });
    }

    return NextResponse.json({ ok: true, guest: updatedGuest });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 500 });
  }
}
