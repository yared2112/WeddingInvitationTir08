import Image from "next/image";
import { Blessing, Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";
import HYMonogram from "@/src/components/layout/HYMonogram";

interface BlessingWallProps {
  blessings: Blessing[];
  heading: string;
  emptyText: string;
  lang: Lang;
}

function getAuthorName(authorName: string, lang: Lang) {
  const names = authorName.trim().split(/\s*\/\s*/);

  if (names.length < 2) {
    return names[0];
  }

  return lang === "am" ? names[0] : names[1];
}

export default function BlessingWall({
  blessings,
  heading,
  emptyText,
  lang,
}: BlessingWallProps) {
  const publicBlessings = blessings.filter((item) => item.is_approved);

  return (
    <section className="space-y-6 text-center">
      <h2 className="text-2xl font-bold text-[#342018] font-ethiopic">
        {heading}
      </h2>

      {publicBlessings.length === 0 ? (
        <p className="py-5 text-sm text-[#6b5b4e] font-ethiopic">{emptyText}</p>
      ) : (
        <div className="mx-auto max-h-96 max-w-2xl overflow-y-auto text-left">
          {publicBlessings.map((item) => (
            <blockquote key={item.id} className="editorial-quote space-y-2">
              <p className="text-base leading-relaxed text-[#342018] font-ethiopic sm:text-lg">
                {item.message}
              </p>
              <p className="text-sm font-medium text-[#765e51] font-ethiopic">
                {getAuthorName(item.author_name, lang)}
              </p>
            </blockquote>
          ))}
        </div>
      )}

      <figure className="relative mx-auto aspect-[3/2] w-full max-w-3xl overflow-hidden rounded-xl bg-[#e9e2d7]">
        <Image
          src="/images/Img0.jpg"
          alt="Henok and Yodit during their wedding ceremony"
          fill
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover object-center saturate-[.82] sepia-[.06] contrast-[.96]"
        />
      </figure>

      <footer className="space-y-2 pb-1 pt-1">
        <HYMonogram
          monogram={WEDDING_CONFIG.monogram}
          className="mx-auto h-16 w-44 text-[#2b2118]"
        />
        <p className="text-sm text-[#6b5b4e] font-ethiopic">
          {lang === "am"
            ? "ፍቅራችሁ ይባረክ፣ በደስታም ይሙላ።"
            : "May your love be blessed and your days filled with joy."}
        </p>
      </footer>
    </section>
  );
}
