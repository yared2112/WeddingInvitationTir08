import Image from "next/image";
import { Blessing, Lang } from "@/src/types/wedding";
import { WEDDING_CONFIG } from "@/src/data/weddingConfig";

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
        <div className="mx-auto max-h-96 max-w-2xl divide-y divide-[#b9914c]/35 overflow-y-auto border-y border-[#b9914c]/45 px-2 text-left">
          {publicBlessings.map((item) => (
            <article key={item.id} className="space-y-2 py-5">
              <p className="text-base leading-relaxed text-[#342018] font-ethiopic sm:text-lg">
                {item.message}
              </p>
              <p className="text-sm font-medium text-[#765e51] font-ethiopic">
                {getAuthorName(item.author_name, lang)}
              </p>
            </article>
          ))}
        </div>
      )}

      <figure className="relative mx-auto aspect-[3/2] w-full max-w-3xl overflow-hidden rounded-xl bg-[#e9e2d7]">
        <Image
          src="/images/Img2.jpg"
          alt="Henok and Yodit during their wedding ceremony"
          fill
          sizes="(max-width: 768px) 100vw, 768px"
          className="object-cover object-center saturate-[.9] contrast-[.97]"
        />
      </figure>

      <footer className="space-y-2 pb-1 pt-1">
        <p className="font-great-vibes text-4xl text-[#7b2434]" aria-label={WEDDING_CONFIG.monogram}>
          {WEDDING_CONFIG.monogram}
        </p>
        <p className="text-sm text-[#6b5b4e] font-ethiopic">
          {lang === "am"
            ? "ፍቅራችሁ ይባረክ፣ በደስታም ይሙላ።"
            : "May your love be blessed and your days filled with joy."}
        </p>
      </footer>
    </section>
  );
}
