import { WeddingEventItem } from "../types/wedding";

const WEDDING_DATES = [
  {
    id: "january-16-2027",
    targetDateIso: "2027-01-16T09:30:00+03:00",
    dualDateDisplay: {
      ethiopian_am: "ቅዳሜ፣ ጥር 08 ቀን 2019 ዓ.ም.",
      ethiopian_en: "Saturday, Tir 08, 2019 E.C.",
      gregorian_am: "January 16, 2027 እ.ኤ.አ.",
      gregorian_en: "Saturday, January 16, 2027",
    },
  },
] as const;

const requestedWeddingDateId = process.env.NEXT_PUBLIC_WEDDING_DATE_ID;

const ACTIVE_WEDDING_DATE =
  WEDDING_DATES.find((date) => date.id === requestedWeddingDateId) ??
  WEDDING_DATES[0];

export const WEDDING_CONFIG = {
  monogram: "H & Y",
  coupleNames: {
    am: ["ዲ/ን ኢ/ር ሔኖክ ተክለወልድ", "እና", "ወ/ሪት ዮዲት ፍቅሩ"],
    en: ["Deacon Engr. Henok Teklewold", "and", "Miss Yodit Fikru"],
  },
  programTitle: {
    am: "የዲ/ን ኢ/ር ሔኖክ ተክለወልድ እና ወ/ሪት ዮዲት ፍቅሩ የሰርግ ሥነ-ሥርዓት",
    en: "Wedding Ceremony of Deacon Engr. Henok Teklewold & Miss Yodit Fikru",
  },
  // Primary ceremony start time in East Africa Time (Addis Ababa, UTC+3)
  weddingDates: WEDDING_DATES,
  activeWeddingDateId: ACTIVE_WEDDING_DATE.id,
  targetDateIso: ACTIVE_WEDDING_DATE.targetDateIso,
  dualDateDisplay: ACTIVE_WEDDING_DATE.dualDateDisplay,
  audioSrc: "/audio/🔴 እመቤታችን ባንቺ ምልጃ ዘማሪ ቀሲስ እስክንድር ወልደ ማርያም @-mahtot_2.mp3",
  heroImage: "/images/image_63970967_optimized_200.jpg",
  galleryImages: [
    "/images/image_63970967_optimized_200.jpg",
    "/images/image_224a5041_optimized_200.jpg",
  ],
  events: [
    {
      id: "reception2",
      time_am: "ከሰዓት 7:00 ሰዓት (1:00 PM)",
      time_en: "1:00 PM (7:00 Local Time)",
      title_am: "የምሳ እና የደስታ ግብዣ",
      title_en: "Wedding Reception & Feast",
      venue_am: "መኖሪያ ቤታችን ውስጥ",
      venue_en: "At Our Home",
      address_am: "ላምበረት አራራት ሆቴል አካባቢ፣ አዲስ አበባ",
      address_en: "Arround Lamberet Ararat Hotel, Addis Ababa",
      map_url: "https://maps.app.goo.gl/3xfSjDAbKbmJPeQp8",
      start_iso: "2027-01-16T13:00:00+03:00",
      end_iso: "2027-01-16T18:00:00+03:00",
    },
  ] satisfies WeddingEventItem[],
};
