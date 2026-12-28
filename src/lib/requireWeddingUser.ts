import "server-only";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/src/lib/supabaseServer";
import { supabaseAdmin } from "@/src/lib/supabaseAdmin";

export type WeddingRole = "admin" | "family_rep";
export type WeddingUser = {
  id: string;
  email: string;
  role: WeddingRole;
  active: boolean;
};

export async function getWeddingUser(): Promise<WeddingUser | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    console.error("Unable to resolve Supabase user:", error?.message);
    return null;
  }
  if (!supabaseAdmin) {
    console.error("Supabase admin client is unavailable.");
    return null;
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("role, active")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.active) {
    console.error(
      "Unable to resolve active wedding profile:",
      profileError?.message ?? "Profile missing or inactive.",
    );
    return null;
  }
  if (profile.role !== "admin" && profile.role !== "family_rep") return null;
  return {
    id: user.id,
    email: user.email ?? "",
    role: profile.role,
    active: true,
  };
}

export async function requireWeddingRole(role: WeddingRole) {
  const user = await getWeddingUser();
  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Authentication required or account inactive." },
        { status: 401 },
      ),
    };
  }
  if (user.role !== role && user.role !== "admin") {
    return {
      user: null,
      response: NextResponse.json({ error: "Forbidden." }, { status: 403 }),
    };
  }
  return { user, response: null };
}
