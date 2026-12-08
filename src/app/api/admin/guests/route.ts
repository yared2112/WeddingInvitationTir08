import { NextResponse } from "next/server";
import { MOCK_GUESTS } from "@/src/data/mockGuests";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

export async function GET(request: Request) {
  const expectedPin =
    process.env.ADMIN_PIN ||
    (process.env.NODE_ENV === "development" ? "2019" : "");
  const headers = { "Cache-Control": "no-store" };

  if (!expectedPin) {
    return NextResponse.json(
      { error: "ADMIN_PIN is not configured." },
      { status: 503, headers },
    );
  }
  if (request.headers.get("x-admin-pin") !== expectedPin) {
    return NextResponse.json({ error: "Unauthorized PIN" }, { status: 401, headers });
  }

  if (!supabaseAdmin) {
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Guest database is not configured." },
        { status: 503, headers },
      );
    }
    return NextResponse.json({ guests: Object.values(MOCK_GUESTS) }, { headers });
  }

  const { data, error } = await supabaseAdmin
    .from("guests")
    .select("*")
    .order("full_name_en", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Unable to load guest list." }, { status: 500, headers });
  }
  return NextResponse.json({ guests: data }, { headers });
}
