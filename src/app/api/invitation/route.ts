import { NextResponse } from "next/server";
import {
  DEFAULT_GUEST,
  INITIAL_BLESSINGS,
  MOCK_GUESTS,
} from "@/src/data/mockGuests";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

export async function GET(request: Request) {
  const guestCode = new URL(request.url).searchParams
    .get("guest")
    ?.trim()
    .toLowerCase();
  const headers = { "Cache-Control": "no-store" };

  if (process.env.NODE_ENV === "development" && guestCode === "local-rsvp-test") {
    return NextResponse.json(
      { guest: MOCK_GUESTS[guestCode], blessings: INITIAL_BLESSINGS },
      { headers },
    );
  }

  if (!supabaseAdmin) {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Guest database is not configured." },
        { status: 503, headers },
      );
    }

    const guest = guestCode ? MOCK_GUESTS[guestCode] : DEFAULT_GUEST;
    if (guestCode && !guest) {
      return NextResponse.json(
        { error: "Invitation not found." },
        { status: 404, headers },
      );
    }

    return NextResponse.json(
      { guest, blessings: INITIAL_BLESSINGS },
      { headers },
    );
  }

  let guest = DEFAULT_GUEST;
  if (guestCode) {
    const { data, error } = await supabaseAdmin
      .from("guests")
      .select(
        "id, invite_code, full_name_am, full_name_en, max_guests, table_number, rsvp_status, attending_count, updated_at",
      )
      .eq("invite_code", guestCode)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Invitation not found." },
        { status: 404, headers },
      );
    }
    guest = data;
  }

  const { data: blessings, error: blessingsError } = await supabaseAdmin
    .from("blessings")
    .select("id, author_name, message, is_approved, created_at")
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (blessingsError) {
    return NextResponse.json(
      { error: "Unable to load blessings." },
      { status: 500, headers },
    );
  }

  return NextResponse.json({ guest, blessings }, { headers });
}
