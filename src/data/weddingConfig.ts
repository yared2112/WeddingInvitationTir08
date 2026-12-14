import { WeddingEventItem } from "../types/wedding";

export const WEDDING_CONFIG = {
  monogram: "H & Y",
  coupleNames: {
    am: "ሔኖክ ተክለወልድ እና ዮዲት ፍቅሩ",
    en: "Henok Teklewold & Yodit Fikru",
  },
  programTitle: {
    am: "የሔኖክ ተክለወልድ እና ዮዲት ፍቅሩ የሰርግ ሥነ-ሥርዓት",
    en: "Wedding Ceremony of Henok Teklewold & Yodit Fikru",
  },
  // Primary ceremony start time in East Africa Time (Addis Ababa, UTC+3)
  targetDateIso: "2027-01-10T09:30:00+03:00",
  dualDateDisplay: {
    ethiopian_am: "እሁድ፣ ጥር 02 ቀን 2019 ዓ.ም.",
    ethiopian_en: "Sunday, Tir 02, 2019 E.C.",
    gregorian_am: "January 10, 2027 እ.ኤ.አ.",
    gregorian_en: "Sunday, January 10, 2027",
  },
  audioSrc: "/audio/🔴 እመቤታችን ባንቺ ምልጃ ዘማሪ ቀሲስ እስክንድር ወልደ ማርያም @-mahtot_2.mp3",
  heroImage: "/images/image_63970967_optimized_200.jpg",
  galleryImages: [
    "/images/image_63970967_optimized_200.jpg",
    "/images/image_224a5041_optimized_200.jpg",
  ],
  events: [
    {
      id: "teklil",
      time_am: "ጠዋት 3:30 ሰዓት (9:30 AM)",
      time_en: "9:30 AM (3:30 Local Time)",
      title_am: "ሥርዓተ ተክሊል",
      title_en: "Holy Matrimony (Teklil Ceremony)",
      venue_am: "የካ ደብረ ሣህል ቅዱስ ሚካኤል ቤተ ክርስቲያን",
      venue_en: "Yeka Debre Sahil St. Michael Church",
      address_am: "ሾላ መገናኛ ፣ አዲስ አበባ",
      address_en: "Shola Megenagna, Addis Ababa",
      map_url: "https://maps.app.goo.gl/VHtpB23Y9MJm5EXN7",
      start_iso: "2027-01-10T09:30:00+03:00",
      end_iso: "2027-01-10T11:30:00+03:00",
    },
    {
      id: "reception",
      time_am: "ከሰዓት 7:00 ሰዓት (1:00 PM)",
      time_en: "1:00 PM (7:00 Local Time)",
      title_am: "የምሳ እና የደስታ ግብዣ",
      title_en: "Wedding Reception & Feast",
      venue_am: "የትምህርት እቃዎች ፕሮዳክሽን እና አከፋፋይ ኢንተርፕራይዝ",
      venue_en:
        "Educational Materials Production and Distribution Enterprise (EMPDE)",
      address_am: "ጉርድ ሾላ፣ አዲስ አበባ",
      address_en: "Gurd Shola, Addis Ababa",
      map_url: "https://maps.app.goo.gl/31R67cD3AadkN2KA7?g_st=aw",
      start_iso: "2027-01-10T13:00:00+03:00",
      end_iso: "2027-01-10T18:00:00+03:00",
    },
  ] satisfies WeddingEventItem[],
};
