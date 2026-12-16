import { Guest, Blessing } from "../types/wedding";

export const MOCK_GUESTS: Record<string, Guest> = {
  "local-rsvp-test": {
    id: "99999999-9999-9999-9999-999999999999",
    invite_code: "local-rsvp-test",
    full_name_am: "የአካባቢ ሙከራ እንግዳ",
    full_name_en: "Local Test Guest",
    max_guests: 1,
    table_number: null,
    rsvp_status: "pending",
    attending_count: 1,
  },
};

export const DEFAULT_GUEST: Guest = {
  id: "00000000-0000-0000-0000-000000000000",
  invite_code: "guest",
  full_name_am: "የተከበሩ እንግዳችን",
  full_name_en: "Our Honored Guest",
  max_guests: 2,
  table_number: null,
  rsvp_status: "pending",
  attending_count: 1,
};

export const INITIAL_BLESSINGS: Blessing[] = [
  {
    id: "b-1",
    author_name: "አቶ ታደሰ ገብረመድህን / Mr. Tadesse G.",
    message: "እግዚአብሔር ጋብቻችሁን እንደ አብርሃምና ሣራ ይባርክ! እንኳን ደስ ያላችሁ።",
    is_approved: true,
    created_at: "2026-12-05T10:00:00Z",
  },
];
