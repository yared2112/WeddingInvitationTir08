import fs from "node:fs";
import path from "node:path";

const outputPath = path.join(
  "public",
  "patterns",
  "wedding-seamless-tile.svg",
);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <defs>
    <g id="motif" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 4 76 40 40 76 4 40Z" stroke="#C59B27" stroke-width="1.5"/>
      <path d="M40 14 66 40 40 66 14 40Z" stroke="#2B2118" stroke-width="1"/>
      <path d="M40 24 56 40 40 56 24 40Z" stroke="#C59B27" stroke-width="1"/>
      <path d="M40 4V14M76 40H66M40 76V66M4 40H14" stroke="#C59B27" stroke-width="1"/>
      <circle cx="40" cy="40" r="3" fill="#C59B27" stroke="none"/>
      <path d="M0 0 40 40M80 0 40 40M0 80 40 40M80 80 40 40" stroke="#2B2118" stroke-width=".65" opacity=".55"/>
    </g>
  </defs>
  <use href="#motif"/>
  <use href="#motif" transform="translate(160 0) scale(-1 1)"/>
  <use href="#motif" transform="translate(0 160) scale(1 -1)"/>
  <use href="#motif" transform="translate(160 160) scale(-1 -1)"/>
</svg>
`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, svg, "utf8");
console.log(`Generated ${outputPath}`);
