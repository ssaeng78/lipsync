import fs from "node:fs";
import path from "node:path";

function bangkokDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  return {
    day: get("day"),
    month: get("month"),
  };
}

function letterForIndex(index) {
  let value = index;
  let suffix = "";
  while (value > 0) {
    value -= 1;
    suffix = String.fromCharCode(65 + (value % 26)) + suffix;
    value = Math.floor(value / 26);
  }
  return suffix;
}

function letterToIndex(letter) {
  let value = 0;
  for (const ch of String(letter || "").toUpperCase()) {
    const code = ch.charCodeAt(0);
    if (code < 65 || code > 90) return 0;
    value = value * 26 + (code - 64);
  }
  return value;
}

/**
 * Multer/busboy often treats UTF-8 filenames as Latin-1, producing mojibake
 * like "à¸ªà¸²à¸§…" instead of Thai. Recover when that pattern is detected.
 */
export function fixUtf8Mojibake(value) {
  const text = String(value || "");
  if (!text) return "";
  if (/[\u0E00-\u0E7F]/.test(text)) return text;
  // Typical UTF-8 Thai misread as Latin-1/Windows-1252 starts with à¸ / à¹
  if (!/[àáâãäåæçèéêëìíîïðñòóôõöøùúûüýÿÀ]/.test(text) && !/Ã./.test(text)) {
    return text;
  }
  try {
    const recovered = Buffer.from(text, "latin1").toString("utf8");
    if (
      recovered.includes("\uFFFD")
      || recovered.length === 0
      || (!/[\u0E00-\u0E7F]/.test(recovered) && recovered === text)
    ) {
      return text;
    }
    if (/[\u0E00-\u0E7F]/.test(recovered) || !/[àáâãäåæçèéêëìíîï]/.test(recovered)) {
      return recovered;
    }
  } catch {
    // keep original
  }
  return text;
}

/** Keep Thai; strip filesystem-invalid characters and noisy prefixes. */
export function sanitizeFinalMp4Title(value) {
  let text = fixUtf8Mojibake(value);
  text = text
    .normalize("NFC")
    .replace(/\.mp4$/i, "")
    .replace(/^.*[\\/]/, "")
    .replace(/^subtitled[-_\s]+/i, "")
    .replace(/^\d{2}[-_]\d{2}[A-Za-z]+\s*/i, "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "")
    .slice(0, 120);
  return text || "งาน";
}

/**
 * Prefer explicit title; fall back to uploaded filename with encoding/prefix cleanup.
 */
export function resolveFinalMp4Title(title, originalName = "") {
  const fromTitle = String(title || "").trim();
  if (fromTitle) return sanitizeFinalMp4Title(fromTitle);
  return sanitizeFinalMp4Title(originalName || "งาน");
}

/**
 * Parse existing filenames like:
 * - 31-07A Title.mp4
 * - 31-07ATitle.mp4
 * - 27_07Aชนะ...mp4
 */
export function parseFinalMp4DayLetter(filename) {
  const base = path.basename(String(filename || ""));
  const match = base.match(/^(\d{2})[-_](\d{2})([A-Za-z]+)/);
  if (!match) return null;
  return {
    day: match[1],
    month: match[2],
    letter: match[3].toUpperCase(),
  };
}

export function nextFinalMp4Letter(existingNames, { day, month } = bangkokDateParts()) {
  let maxIndex = 0;
  for (const name of existingNames) {
    const parsed = parseFinalMp4DayLetter(name);
    if (!parsed) continue;
    if (parsed.day !== day || parsed.month !== month) continue;
    maxIndex = Math.max(maxIndex, letterToIndex(parsed.letter));
  }
  return letterForIndex(maxIndex + 1);
}

export function buildFinalMp4Filename(title, letter, dateParts = bangkokDateParts()) {
  const safeTitle = sanitizeFinalMp4Title(title);
  return `${dateParts.day}-${dateParts.month}${letter} ${safeTitle}.mp4`;
}

/** RFC 5987 Content-Disposition for UTF-8 filenames (ASCII fallback + filename*). */
export function contentDispositionAttachment(filename) {
  const basename = path.basename(String(filename || "video.mp4"));
  const ascii = basename
    .replace(/[^\x20-\x7E]/g, "_")
    .replace(/"+/g, "")
    .replace(/\s+/g, " ")
    .trim() || "video.mp4";
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(basename)}`;
}

export async function allocateFinalMp4Path(dir, title, date = new Date()) {
  const dateParts = bangkokDateParts(date);
  await fs.promises.mkdir(dir, { recursive: true });
  const existing = await fs.promises.readdir(dir);
  const letter = nextFinalMp4Letter(existing, dateParts);
  const filename = buildFinalMp4Filename(title, letter, dateParts);
  const savedPath = path.join(dir, filename);
  return { filename, savedPath, letter, dateParts };
}
