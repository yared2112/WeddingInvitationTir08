import { NextResponse } from "next/server";
import {
  DEFAULT_GUEST,
  INITIAL_BLESSINGS,
  MOCK_GUESTS,
} from "@/src/data/mockGuests";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

type GuestLookupRow = {
  id: string;
  invite_code: string;
  full_name_am: string;
  full_name_en: string;
  max_guests: number;
  table_number: string | null;
  rsvp_status: "pending" | "attending" | "declined";
  attending_count: number;
  updated_at?: string;
};

function escapeIlikePattern(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
}

export async function GET(request: Request) {
  const guestCode = new URL(request.url).searchParams
    .get("guest")
    ?.trim();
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

    const mockMatches = guestCode
      ? Object.values(MOCK_GUESTS).filter(
          (candidate) =>
            candidate.invite_code.toLowerCase() === guestCode.toLowerCase(),
        )
      : [];
    if (guestCode && mockMatches.length > 1) {
      return NextResponse.json(
        {
          error:
            "Invitation code is ambiguous because multiple codes differ only by capitalization.",
        },
        { status: 409, headers },
      );
    }
    const guest = guestCode ? mockMatches[0] : DEFAULT_GUEST;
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
      .ilike("invite_code", escapeIlikePattern(guestCode));

    if (error) {
      return NextResponse.json(
        { error: "Invitation not found." },
        { status: 404, headers },
      );
    }

    const matches = (data ?? []) as GuestLookupRow[];
    if (matches.length === 1) {
      guest = matches[0];
    } else if (matches.length > 1) {
      return NextResponse.json(
        {
          error:
            "Invitation code is ambiguous because multiple codes differ only by capitalization.",
        },
        { status: 409, headers },
      );
    } else {
      return NextResponse.json(
        { error: "Invitation not found." },
        { status: 404, headers },
      );
    }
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
