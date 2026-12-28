import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";
import { requireWeddingRole } from "@/src/lib/requireWeddingUser";

export async function GET() {
  const { user, response } = await requireWeddingRole("admin");
  if (response) return response;
  if (!supabaseAdmin || !user)
    return NextResponse.json(
      { error: "Database unavailable." },
      { status: 503 },
    );

  const [families, guests, reps] = await Promise.all([
    supabaseAdmin
      .from("families")
      .select("id, name, side")
      .order("name"),
    supabaseAdmin
      .from("guests")
      .select(
        "id, invite_code, full_name_am, full_name_en, max_guests, table_number, rsvp_status, attending_count",
      )
      .order("full_name_en"),
    supabaseAdmin
      .from("profiles")
      .select("id, full_name, role, active")
      .eq("role", "family_rep")
      .order("full_name"),
  ]);
  const failed = [families.error, guests.error, reps.error].some(Boolean);
  if (failed)
    return NextResponse.json(
      { error: "Unable to load assignment dashboard." },
      { status: 500 },
    );
  const [
    { data: familyMembers },
    { data: familyGuests },
    { data: individualAssignments },
  ] = await Promise.all([
    supabaseAdmin.from("family_members").select("family_id, user_id"),
    supabaseAdmin.from("family_guests").select("family_id, guest_id"),
    supabaseAdmin.from("guest_assignments").select("guest_id, assigned_to"),
  ]);
  return NextResponse.json({
    families: families.data ?? [],
    guests: guests.data ?? [],
    reps:
      reps.data?.map((rep) => ({
        user_id: rep.id,
        full_name: rep.full_name,
        role: rep.role,
        active: rep.active,
      })) ?? [],
    familyMembers: familyMembers ?? [],
    familyGuests: familyGuests ?? [],
    individualAssignments: individualAssignments ?? [],
  });
}

export async function POST(request: Request) {
  const { user, response } = await requireWeddingRole("admin");
  if (response) return response;
  if (!supabaseAdmin || !user)
    return NextResponse.json(
      { error: "Database unavailable." },
      { status: 503 },
    );

  const body = (await request.json().catch(() => null)) as null | {
    action?: string;
    name?: string;
    side?: string;
    notes?: string;
    family_id?: string;
    guest_id?: string;
    user_id?: string;
    email?: string;
    full_name?: string;
  };
  if (!body?.action)
    return NextResponse.json({ error: "Missing action." }, { status: 400 });

  if (body.action === "create_family") {
    if (
      !body.name?.trim() ||
      !["bride", "groom", "both"].includes(body.side ?? "")
    )
      return NextResponse.json(
        { error: "Enter a family name and valid side." },
        { status: 400 },
      );
    const { data, error } = await supabaseAdmin
      .from("families")
      .insert({
        name: body.name.trim(),
        side: body.side,
      })
      .select()
      .single();
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ family: data }, { status: 201 });
  }

  if (body.action === "invite_family_rep") {
    if (!body.email?.trim() || !body.family_id)
      return NextResponse.json(
        { error: "Email and family are required." },
        { status: 400 },
      );
    const redirectTo = process.env.NEXT_PUBLIC_SITE_URL
      ? `${process.env.NEXT_PUBLIC_SITE_URL}/family?set-password=1`
      : undefined;
    const inviteResult = await supabaseAdmin.auth.admin.inviteUserByEmail(
      body.email.trim(),
      {
        redirectTo,
        data: { full_name: body.full_name?.trim() || body.email.trim() },
      },
    );
    let authUser: { id: string } | null = inviteResult.data?.user ?? null;
    if (inviteResult.error) {
      const alreadyRegistered =
        inviteResult.error.code === "email_exists" ||
        inviteResult.error.message
          .toLowerCase()
          .includes("already been registered");
      if (!alreadyRegistered)
        return NextResponse.json(
          { error: inviteResult.error.message },
          { status: 400 },
        );

      let page = 1;
      while (!authUser) {
        const { data, error } =
          await supabaseAdmin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error)
          return NextResponse.json(
            { error: "Unable to find the existing account." },
            { status: 400 },
          );
        authUser =
          data.users.find(
            (candidate) =>
              candidate.email?.toLowerCase() === body.email?.toLowerCase(),
          ) ?? null;
        if (!authUser && data.users.length < 1000) break;
        page++;
      }
      if (!authUser)
        return NextResponse.json(
          { error: "The existing account could not be found." },
          { status: 400 },
        );

      const { error: resetError } =
        await supabaseAdmin.auth.resetPasswordForEmail(body.email.trim(), {
          redirectTo,
        });
      if (resetError)
        return NextResponse.json(
          { error: resetError.message },
          { status: 400 },
        );
    }
    if (!authUser)
      return NextResponse.json(
        { error: "Invite failed." },
        { status: 400 },
      );
    const { error: memberError } = await supabaseAdmin
      .from("family_members")
      .upsert(
        { family_id: body.family_id, user_id: authUser.id },
        { onConflict: "family_id,user_id" },
      );
    if (memberError)
      return NextResponse.json(
        {
          error: `User invited but family membership failed: ${memberError.message}`,
        },
        { status: 400 },
      );
    const { error: activateError } = await supabaseAdmin
      .from("profiles")
      .upsert({
        id: authUser.id,
        full_name: body.full_name?.trim() || body.email.trim(),
        role: "family_rep",
        active: true,
      });
    if (activateError)
      return NextResponse.json(
        {
          error: `User invited and assigned, but profile activation failed: ${activateError.message}`,
        },
        { status: 400 },
      );
    return NextResponse.json(
      { ok: true, invited_email: body.email.trim() },
      { status: 201 },
    );
  }

  if (body.action === "assign_family_guest") {
    if (!body.family_id || !body.guest_id)
      return NextResponse.json(
        { error: "Family and guest are required." },
        { status: 400 },
      );
    const { error } = await supabaseAdmin
      .from("family_guests")
      .upsert({
        family_id: body.family_id,
        guest_id: body.guest_id,
      });
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "assign_individual") {
    if (!body.user_id || !body.guest_id)
      return NextResponse.json(
        { error: "Representative and guest are required." },
        { status: 400 },
      );
    const { data: rep, error: repError } = await supabaseAdmin
      .from("profiles")
      .select("id, role, active")
      .eq("id", body.user_id)
      .single();
    if (repError || !rep || rep.role !== "family_rep" || !rep.active)
      return NextResponse.json(
        { error: "Select an active family representative." },
        { status: 400 },
      );
    const { error } = await supabaseAdmin
      .from("guest_assignments")
      .upsert({
        guest_id: body.guest_id,
        assigned_to: body.user_id,
        assigned_by: user.id,
      });
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
