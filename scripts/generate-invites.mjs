import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

// Set INVITE_BASE_URL to your deployed domain before generating production links.
const BASE_URL =
  process.env.INVITE_BASE_URL ||
  "https://wedding-invitation-gray-nu.vercel.app";

const INPUT_PATH = path.join("scripts", "guests.csv");
const OUTPUT_DIR = path.join("scripts", "output");
const SUPABASE_CSV_PATH = path.join(OUTPUT_DIR, "supabase-import.csv");
const SHARE_HTML_PATH = path.join(OUTPUT_DIR, "share-links.html");
const INVITE_CODE_REGISTRY_PATH = path.join("scripts", "invite-codes.json");

function parseCsvLine(line) {
  const fields = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

function escapeCsvCell(value) {
  if (value === null || value === undefined || value === "") return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildInviteCode(usedCodes, preferredCode = "") {
  const code = preferredCode.trim() || crypto.randomBytes(16).toString("hex");
  if (usedCodes.has(code)) {
    throw new Error(`Duplicate invite_code "${code}" in the guest list.`);
  }
  usedCodes.add(code);
  return code;
}

function inviteCodeKey(name) {
  return crypto
    .createHash("sha256")
    .update(name.trim().toLowerCase())
    .digest("hex");
}

function readInviteCodeRegistry() {
  if (!fs.existsSync(INVITE_CODE_REGISTRY_PATH)) return {};
  return JSON.parse(fs.readFileSync(INVITE_CODE_REGISTRY_PATH, "utf8"));
}

function readExistingInviteCodes() {
  if (!fs.existsSync(SUPABASE_CSV_PATH)) return new Map();

  const lines = fs
    .readFileSync(SUPABASE_CSV_PATH, "utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0);

  return new Map(
    lines.slice(1).map((line) => {
      const [inviteCode = "", , fullNameEn = ""] = parseCsvLine(line);
      return [fullNameEn.trim().toLowerCase(), inviteCode.trim()];
    }),
  );
}

function normalizePhoneForWhatsApp(rawPhone = "") {
  const digits = rawPhone.replace(/[^0-9]/g, "");

  // Ethiopian mobile numbers are written locally as 09... / 07... . WhatsApp
  // expects the country code and the national trunk zero removed.
  if (/^0[97]\d{8}$/.test(digits)) {
    return `251${digits.slice(1)}`;
  }

  // Reject incomplete Ethiopian numbers rather than creating a broken wa.me
  // link. Keep valid international numbers usable as supplied.
  if (digits.startsWith("251")) {
    return /^251[97]\d{8}$/.test(digits) ? digits : "";
  }

  if (digits.startsWith("0")) return "";
  return digits.length >= 8 && digits.length <= 15 ? digits : "";
}

function run() {
  if (!fs.existsSync(INPUT_PATH)) {
    console.error(`Missing input file: ${INPUT_PATH}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(INPUT_PATH, "utf8").replace(/^\uFEFF/, "");
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length < 2) {
    console.error(
      "scripts/guests.csv must include a header row and at least one guest row.",
    );
    process.exit(1);
  }

  const usedCodes = new Set();
  const existingInviteCodes = readExistingInviteCodes();
  const inviteCodeRegistry = readInviteCodeRegistry();
  const guests = lines.slice(1).map((line, index) => {
    const [
      fullNameAm = "",
      fullNameEn = "",
      phone = "",
      maxGuestsRaw = "1",
      tableNumberRaw = "",
      inviteCodeRaw = "",
    ] = parseCsvLine(line);

    if (!fullNameAm && !fullNameEn) {
      throw new Error(
        `Row ${index + 2} is missing both full_name_am and full_name_en.`,
      );
    }

    const guestName = fullNameEn || fullNameAm;
    const codeKey = inviteCodeKey(guestName);
    const existingCode = existingInviteCodes.get(
      guestName.trim().toLowerCase(),
    );
    const inviteCode = buildInviteCode(
      usedCodes,
      inviteCodeRaw || inviteCodeRegistry[codeKey] || existingCode || "",
    );
    inviteCodeRegistry[codeKey] = inviteCode;
    const parsedMax = Number.parseInt(maxGuestsRaw, 10);
    const maxGuests =
      Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : 1;
    const tableNumber = tableNumberRaw.trim();
    const inviteUrl = `${BASE_URL.replace(/\/+$/, "")}/?guest=${encodeURIComponent(inviteCode)}`;

    return {
      inviteCode,
      fullNameAm: fullNameAm || fullNameEn,
      fullNameEn: fullNameEn || fullNameAm,
      phone: phone.trim(),
      waPhone: normalizePhoneForWhatsApp(phone),
      maxGuests,
      tableNumber,
      inviteUrl,
    };
  });

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(
    INVITE_CODE_REGISTRY_PATH,
    `${JSON.stringify(inviteCodeRegistry, null, 2)}\n`,
    "utf8",
  );

  // 1. Write scripts/output/supabase-import.csv
  const csvHeader = [
    "invite_code",
    "full_name_am",
    "full_name_en",
    "max_guests",
    "table_number",
  ].join(",");

  const csvBody = guests.map((g) =>
    [
      escapeCsvCell(g.inviteCode),
      escapeCsvCell(g.fullNameAm),
      escapeCsvCell(g.fullNameEn),
      g.maxGuests,
      escapeCsvCell(g.tableNumber), // Blank when unassigned
    ].join(","),
  );

  fs.writeFileSync(
    SUPABASE_CSV_PATH,
    `\uFEFF${[csvHeader, ...csvBody].join("\n")}`,
    "utf8",
  );

  // 2. Write scripts/output/share-links.html
  const cards = guests
    .map((g) => {
      const shareMessage = [
        "✝ የሰርግ ጥሪ | Wedding Invitation ✝",
        "",
        `ለተከበሩ ${g.fullNameAm}`,
        `Dear ${g.fullNameEn},`,
        "",
        "የግል የሰርግ ጥሪ ካርድዎን ለመክፈት ከታች ያለውን ሊንክ ይጫኑ:",
        "Tap the link below to open your personalized invitation:",
        g.inviteUrl,
      ].join("\n");

      const telegramText = `✝ የሰርግ ጥሪ | Wedding Invitation ✝\nለተከበሩ ${g.fullNameAm} / Dear ${g.fullNameEn}`;
      const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
        g.inviteUrl,
      )}&text=${encodeURIComponent(telegramText)}`;

      const whatsappHref = g.waPhone
        ? `https://wa.me/${g.waPhone}?text=${encodeURIComponent(shareMessage)}`
        : `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

      const tableMeta = g.tableNumber
        ? ` • Table: <strong>${escapeHtml(g.tableNumber)}</strong>`
        : " • Table: <em>Unassigned</em>";

      return `
        <article class="card">
          <div class="details">
            <h2>${escapeHtml(g.fullNameAm)}</h2>
            <p class="en">${escapeHtml(g.fullNameEn)}</p>
            <p class="meta">
              Seats: <strong>${g.maxGuests}</strong>${tableMeta}
              ${g.phone ? ` • Phone: <strong>${escapeHtml(g.phone)}</strong>${g.waPhone ? "" : " <em>(check number; WhatsApp will ask you to choose a recipient)</em>"}` : ""}
            </p>
            <input type="text" readonly value="${escapeHtml(g.inviteUrl)}" aria-label="Invite URL" />
          </div>
          <div class="actions">
            <a class="btn tg" href="${telegramHref}" target="_blank" rel="noopener noreferrer">Send via Telegram</a>
            <a class="btn wa" href="${whatsappHref}" target="_blank" rel="noopener noreferrer">Send via WhatsApp</a>
            <button class="btn copy" type="button" data-url="${escapeHtml(g.inviteUrl)}">Copy Link</button>
          </div>
        </article>
      `;
    })
    .join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Guest Share Links (${guests.length})</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #faf7f2; color: #2c241e; margin: 0; padding: 24px; }
    .wrap { max-width: 820px; margin: 0 auto; }
    h1 { margin: 0 0 6px; font-size: 24px; }
    .sub { margin: 0 0 20px; color: #6e5d4f; font-size: 14px; }
    .card { background: #fff; border: 1px solid #e5d7be; border-radius: 12px; padding: 16px; margin-bottom: 14px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px; }
    .details { flex: 1 1 340px; }
    h2 { margin: 0 0 2px; font-size: 18px; }
    .en { margin: 0 0 6px; color: #5a4d41; font-size: 14px; }
    .meta { margin: 0 0 10px; font-size: 12px; color: #8c6d1f; }
    input { width: 100%; box-sizing: border-box; padding: 7px 10px; border: 1px solid #d5c09a; border-radius: 8px; background: #faf7f2; color: #2c241e; font-size: 12px; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .btn { border: 0; border-radius: 8px; padding: 9px 13px; font-size: 12px; font-weight: 600; color: #fff; text-decoration: none; cursor: pointer; }
    .tg { background: #0088cc; }
    .wa { background: #25d366; }
    .copy { background: #2c241e; }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Wedding Guest Share Links</h1>
    <p class="sub">Generated ${guests.length} invite links. Upload <code>scripts/output/supabase-import.csv</code> to Supabase first.</p>
    ${cards}
  </div>
  <script>
    document.querySelectorAll("button.copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const url = btn.getAttribute("data-url") || "";
        try {
          await navigator.clipboard.writeText(url);
          const prev = btn.textContent;
          btn.textContent = "Copied!";
          setTimeout(() => { btn.textContent = prev; }, 1500);
        } catch {
          const input = btn.closest(".card")?.querySelector("input");
          if (input) { input.select(); document.execCommand("copy"); }
        }
      });
    });
  </script>
</body>
</html>`;

  fs.writeFileSync(SHARE_HTML_PATH, html, "utf8");

  console.log(`Generated ${guests.length} guest invites:`);
  console.log(`- ${SUPABASE_CSV_PATH}`);
  console.log(`- ${SHARE_HTML_PATH}`);
}

run();
