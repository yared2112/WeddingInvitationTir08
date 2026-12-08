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
  "65bb4e14111fc3d750689b0200907214": {
    id: "11111111-1111-1111-1111-111111111111",
    invite_code: "65bb4e14111fc3d750689b0200907214",
    full_name_am: "አቶ አበበ ከበደ እና ቤተሰቡ",
    full_name_en: "Mr. Abebe Kebede & Family",
    max_guests: 3,
    table_number: "ጠረጴዛ 4 (Table 4)",
    rsvp_status: "pending",
    attending_count: 1,
  },
  "38c3665786076a517efa342c52042133": {
    id: "22222222-2222-2222-2222-222222222222",
    invite_code: "38c3665786076a517efa342c52042133",
    full_name_am: "ወ/ሪት ሳራ መኮንን",
    full_name_en: "Ms. Sara Mekonnen",
    max_guests: 1,
    table_number: null, // Optional: badge will stay hidden
    rsvp_status: "pending",
    attending_count: 1,
  },
  "0e162c78fd0230b37bb4d7194bd35f00": {
    id: "33333333-3333-3333-3333-333333333333",
    invite_code: "0e162c78fd0230b37bb4d7194bd35f00",
    full_name_am: "ዶ/ር ዳንኤል ተስፋዬ",
    full_name_en: "Dr. Daniel Tesfaye",
    max_guests: 1,
    table_number: "VIP 1",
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
