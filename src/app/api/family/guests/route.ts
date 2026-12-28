import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";
import { requireWeddingRole } from "@/src/lib/requireWeddingUser";
import type { WeddingFamily } from "@/src/types/wedding";

type FamilyMembership = {
  family_id: string;
  families: WeddingFamily[] | null;
};

export async function GET() {
  const { user, response } = await requireWeddingRole("family_rep");
  if (response) return response;
  if (!supabaseAdmin || !user)
    return NextResponse.json(
      { error: "Database unavailable." },
      { status: 503 },
    );

  const [
    { data: memberships, error: memberError },
    { data: direct, error: directError },
  ] = await Promise.all([
    supabaseAdmin
      .from("family_members")
      .select("family_id, families(id, name, side)")
      .eq("user_id", user.id),
    supabaseAdmin
      .from("guest_assignments")
      .select("guest_id")
      .eq("assigned_to", user.id),
  ]);
  if (memberError || directError)
    return NextResponse.json(
      { error: "Unable to load assignments." },
      { status: 500 },
    );

  const membershipRows = (memberships ?? []) as FamilyMembership[];
  const familyIds = membershipRows.map((membership) => membership.family_id);
  let familyGuestRows: { guest_id: string }[] = [];
  let familyGuestError = null;
  if (familyIds.length) {
    const result = await supabaseAdmin
      .from("family_guests")
      .select("guest_id")
      .in("family_id", familyIds);
    familyGuestRows = (result.data ?? []) as { guest_id: string }[];
    familyGuestError = result.error;
  }
  if (familyGuestError)
    return NextResponse.json(
      { error: "Unable to load family guest list." },
      { status: 500 },
    );

  const ids = [
    ...new Set([
      ...(direct ?? []).map((x) => x.guest_id),
      ...(familyGuestRows ?? []).map((x: { guest_id: string }) => x.guest_id),
    ]),
  ];
  if (!ids.length)
    return NextResponse.json({
      guests: [],
      families: membershipRows.flatMap(
        (membership) => membership.families ?? [],
      ),
    });

  const { data: guests, error: guestsError } = await supabaseAdmin
    .from("guests")
    .select(
      "id, invite_code, full_name_am, full_name_en, max_guests, table_number, rsvp_status, attending_count",
    )
    .in("id", ids)
    .order("full_name_en");
  if (guestsError)
    return NextResponse.json(
      { error: "Unable to load assigned guests." },
      { status: 500 },
    );
  return NextResponse.json({
    guests: guests ?? [],
    families: membershipRows.flatMap((membership) => membership.families),
  });
}

export async function POST(request: Request) {
  const { user, response } = await requireWeddingRole("family_rep");
  if (response) return response;
  if (!supabaseAdmin || !user)
    return NextResponse.json(
      { error: "Database unavailable." },
      { status: 503 },
    );
  const body = (await request.json().catch(() => null)) as null | {
    guest_id?: string;
    channel?: string;
  };
  if (
    !body?.guest_id ||
    !["whatsapp", "telegram", "other"].includes(body.channel ?? "")
  ) {
    return NextResponse.json(
      { error: "Guest and valid channel are required." },
      { status: 400 },
    );
  }
  const { data: guestAccess } = await supabaseAdmin
    .from("guest_assignments")
    .select("guest_id")
    .eq("guest_id", body.guest_id)
    .eq("assigned_to", user.id)
    .maybeSingle();
  const { data: memberRows } = await supabaseAdmin
    .from("family_members")
    .select("family_id")
    .eq("user_id", user.id);
  const familyIds = (memberRows ?? []).map((m) => m.family_id);
  let familyAccess = false;
  if (familyIds.length) {
    const { data } = await supabaseAdmin
      .from("family_guests")
      .select("guest_id")
      .eq("guest_id", body.guest_id)
      .in("family_id", familyIds)
      .maybeSingle();
    familyAccess = !!data;
  }
  if (!guestAccess && !familyAccess)
    return NextResponse.json(
      { error: "This guest is not assigned to your account." },
      { status: 403 },
    );
  const { error } = await supabaseAdmin.from("invitation_logs").insert({
    guest_id: body.guest_id,
    sent_by: user.id,
    channel: body.channel,
  });
  if (error)
    return NextResponse.json(
      { error: "Invitation share could not be logged." },
      { status: 500 },
    );
  return NextResponse.json({ ok: true });
}
