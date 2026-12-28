export type Lang = "am" | "en";

export type RsvpStatus = "pending" | "attending" | "declined";

export interface Guest {
  id: string;
  invite_code: string;
  full_name_am: string;
  full_name_en: string;
  max_guests: number;
  table_number?: string | null; // Strictly optional: hidden in UI when null/empty
  rsvp_status: RsvpStatus;
  attending_count: number;
  updated_at?: string;
}

export interface Blessing {
  id: string;
  guest_id?: string | null;
  author_name: string;
  message: string;
  is_approved: boolean;
  created_at: string;
}

export interface WeddingEventItem {
  id: string;
  time_am: string;
  time_en: string;
  title_am: string;
  title_en: string;
  venue_am: string;
  venue_en: string;
  address_am: string;
  address_en: string;
  map_url: string;
  start_iso: string; // ISO 8601 with +03:00 (EAT) for .ics calendar generation
  end_iso: string;
}

export type WeddingFamilySide = "bride" | "groom" | "both";

export interface WeddingFamily {
  id: string;
  name: string;
  side: WeddingFamilySide;
  notes?: string | null;
}

export interface FamilyRepresentative {
  user_id: string;
  full_name: string | null;
  role: "family_rep";
  active: boolean;
}

export interface GuestAssignment {
  guest_id: string;
  assigned_to: string;
  assigned_by?: string | null;
  created_at?: string;
}

export interface FamilyGuestAssignment {
  family_id: string;
  guest_id: string;
  assigned_by?: string | null;
  created_at?: string;
}
