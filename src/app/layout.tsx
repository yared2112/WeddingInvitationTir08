import type { Metadata } from "next";
import { Playfair_Display, Noto_Sans_Ethiopic } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

const ethiopic = Noto_Sans_Ethiopic({
  subsets: ["ethiopic"],
  weight: ["400", "600", "700"],
  variable: "--font-ethiopic",
});

const siteUrl =
  process.env.INVITE_BASE_URL ??
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://wedding-invitation-gray-nu.vercel.app");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "የሰርግ ጥሪ | Wedding Invitation",
  description: "You are cordially invited to celebrate our wedding.",
  openGraph: {
    title: "የሰርግ ጥሪ | Wedding Invitation",
    description: "You are cordially invited to celebrate our wedding.",
    images: [
      {
        url: "/images/image_63970967_optimized_200.jpg",
        alt: "Wedding invitation",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="am" className={`${playfair.variable} ${ethiopic.variable}`}>
      <body className="bg-[#FFFDF8] text-[#2B2118] antialiased selection:bg-[#D4A017]/20">
        {children}
      </body>
    </html>
  );
}
