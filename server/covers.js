import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { uploadImageBuffer } from "./storage.js";
import { config } from "./config.js";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
export const COVER_TEMPLATE_PATH = path.join(ROOT, "public", "assets", "cover-template.png");
export const COVER_OUTPUT_DIR = path.join(ROOT, "outputs", "covers");

const FONT_CANDIDATES = [
  path.join(ROOT, "fonts", "GoogleSans-Variable.ttf"),
  path.join(ROOT, "fonts", "NotoSansThai-Regular.ttf"),
  path.join(ROOT, "fonts", "Kanit-Regular.ttf"),
];

/** Defaults tuned for 576×1024 template / gold circle. */
const DEFAULT_COVER_FONT_SIZE = 48;
const DEFAULT_COVER_LINE_SPACING = 1.35;
const DEFAULT_COVER_OFFSET_X = -10;
const DEFAULT_COVER_OFFSET_Y = 14;
const GOLD_CIRCLE_CX = 0.5;
const GOLD_CIRCLE_CY = 0.449;

/** Cover font catalog — only Thai-capable regular faces for Step 5. */
const COVER_FONT_CATALOG = [
  {
    id: "google-sans-variable",
    file: "GoogleSans-Variable.ttf",
    label: "Google Sans (หัวกลม) — แนะนำ",
    thai: true,
  },
  {
    id: "noto-sans-thai",
    file: "NotoSansThai-Regular.ttf",
    label: "Noto Sans Thai (หัวกลม)",
    thai: true,
  },
  {
    id: "kanit",
    file: "Kanit-Regular.ttf",
    label: "Kanit",
    thai: true,
  },
  {
    id: "adirek-sans",
    file: "AdirekSans-Regular.ttf",
    label: "Adirek Sans",
    thai: true,
  },
  {
    id: "tahoma",
    file: "Tahoma.ttf",
    label: "Tahoma",
    thai: true,
  },
  {
    id: "thonburi",
    file: "Thonburi.ttc",
    label: "Thonburi (มีหัว)",
    thai: true,
  },
];

export const DEFAULT_COVER_FONT_ID = "google-sans-variable";

export async function listCoverFonts() {
  const fonts = [];
  for (const entry of COVER_FONT_CATALOG) {
    const fontPath = path.join(ROOT, "fonts", entry.file);
    try {
      await fs.access(fontPath);
      fonts.push({
        id: entry.id,
        label: entry.label,
        file: entry.file,
        path: fontPath,
        default: entry.id === DEFAULT_COVER_FONT_ID,
      });
    } catch {
      // skip missing files
    }
  }
  return fonts;
}

async function resolveFontById(fontId) {
  const fonts = await listCoverFonts();
  const wanted = String(fontId || "").trim();
  const match = fonts.find((font) => font.id === wanted)
    || fonts.find((font) => font.id === DEFAULT_COVER_FONT_ID)
    || fonts[0];
  return match || null;
}

function normalizeCoverTitle(value) {
  return String(value || "")
    .replace(/\.mp4$/i, "")
    .replace(/^\d+\s*[_-]\s*/u, "")
    .replace(/[_-]+/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function safeFilename(value) {
  return normalizeCoverTitle(value)
    .replace(/[\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80) || "cover";
}

function splitTitle(title) {
  const normalized = normalizeCoverTitle(title) || "ชื่อเรื่อง";
  if (normalized.includes("\n")) {
    return normalized
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 6);
  }

  const words = normalized.split(" ");
  const lines = [];
  let current = "";

  if (words.length === 1 && words[0].length > 14) {
    for (let index = 0; index < words[0].length; index += 12) {
      lines.push(words[0].slice(index, index + 12));
    }
    return lines.slice(0, 4);
  }

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= 14 || current.length === 0) {
      current = next;
      continue;
    }
    lines.push(current);
    current = word;
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

function themePalette(theme) {
  if (theme === "warm") {
    return {
      line: "#d69a34",
      lineSoft: "#fff2cf",
      text: ["#8f0a10", "#1f1711", "#11481d"],
      shadow: "rgba(255,255,255,0.9)",
      overlay: "rgba(255,249,237,0.92)",
    };
  }
  return {
    line: "#b8d5ff",
    lineSoft: "#ffffff",
    text: ["#0e3d8a", "#79afe8", "#0e3d8a"],
    shadow: "rgba(255,255,255,0.95)",
    overlay: "rgba(248,251,255,0.94)",
  };
}

function buildOverlaySvg({ width, height, title, theme }) {
  const palette = themePalette(theme);
  const lines = splitTitle(title);
  const centerX = width / 2;
  const centerY = height * 0.525;
  const panelWidth = width * 0.49;
  const panelHeight = height * 0.235;
  const panelX = centerX - (panelWidth / 2);
  const panelY = centerY - (panelHeight / 2);
  const baseFont = Math.round(Math.min(width * 0.082, 110));
  const lineGap = Math.round(baseFont * 0.95);
  const lineStyles = [
    { size: Math.round(baseFont * 1.02), weight: 700, color: palette.text[0] },
    { size: Math.round(baseFont * 0.62), weight: 700, color: palette.text[1] },
    { size: Math.round(baseFont * 0.86), weight: 700, color: palette.text[2] },
  ];
  const startY = centerY - (((lines.length - 1) * lineGap) / 2) + (baseFont * 0.18);
  const textLines = lines.map((line, index) => {
    const style = lineStyles[Math.min(index, lineStyles.length - 1)];
    const color = palette.text[Math.min(index, palette.text.length - 1)];
    const y = Math.round(startY + (index * lineGap));
    return `
      <text
        x="${centerX}"
        y="${y}"
        text-anchor="middle"
        font-family="'Noto Sans Thai', 'Noto Sans Thai UI', sans-serif"
        font-size="${style.size}"
        font-weight="${style.weight}"
        fill="${color}"
        style="paint-order: stroke fill; stroke: ${palette.shadow}; stroke-width: ${Math.max(2, width * 0.0018)}px; stroke-linejoin: round;"
      >${escapeXml(line)}</text>
    `;
  }).join("");

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="softBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="${Math.max(16, width * 0.006)}" />
        </filter>
      </defs>
      <ellipse cx="${centerX}" cy="${centerY}" rx="${panelWidth * 0.52}" ry="${panelHeight * 0.58}" fill="${palette.overlay}" filter="url(#softBlur)" />
      <ellipse cx="${centerX}" cy="${centerY}" rx="${panelWidth * 0.49}" ry="${panelHeight * 0.52}" fill="${palette.overlay}" opacity="0.96" />
      <ellipse cx="${centerX}" cy="${centerY}" rx="${panelWidth * 0.53}" ry="${panelHeight * 0.61}" fill="none" stroke="${palette.line}" stroke-opacity="0.32" stroke-width="${Math.max(2, width * 0.0018)}" />
      <rect x="${Math.round(panelX)}" y="${Math.round(panelY)}" width="${Math.round(panelWidth)}" height="${Math.round(panelHeight)}" rx="${Math.round(width * 0.03)}" fill="rgba(255,255,255,0.01)" />
      ${textLines}
    </svg>
  `;
}

async function resolveFontPath() {
  for (const candidate of FONT_CANDIDATES) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // try next
    }
  }
  return null;
}

function fontLabel(fontPath) {
  const base = path.basename(fontPath || "");
  if (/GoogleSans/i.test(base)) return "Google Sans Variable (ใกล้เคียง Google Sans Thai)";
  if (/NotoSansThai/i.test(base)) return "Noto Sans Thai";
  if (/Kanit/i.test(base)) return "Kanit";
  return base || "system";
}

async function resolveOpenAIKey() {
  const fromConfig = String(config.openaiApiKey || process.env.OPENAI_API_KEY || "").trim();
  if (fromConfig) return fromConfig;

  const keychainQueries = [
    ["find-generic-password", "-s", "OPENAI_API_KEY", "-a", "codex-runninghub", "-w"],
    ["find-generic-password", "-s", "OPENAI_API_KEY", "-w"],
    ["find-generic-password", "-a", "OPENAI_API_KEY", "-w"],
  ];

  for (const args of keychainQueries) {
    try {
      const { stdout } = await execFileAsync("security", args, { timeout: 3000 });
      const key = String(stdout || "").trim();
      if (key) return key;
    } catch {
      // continue
    }
  }
  return "";
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function buildCircleTitleSvg({
  width,
  height,
  title,
  fontPath,
  fontSize: fontSizeInput,
  lineSpacing: lineSpacingInput,
  offsetX: offsetXInput,
  offsetY: offsetYInput,
}) {
  const lines = splitTitle(title);
  const offsetX = Math.round(clampNumber(offsetXInput, -300, 300, DEFAULT_COVER_OFFSET_X));
  const offsetY = Math.round(clampNumber(offsetYInput, -400, 400, DEFAULT_COVER_OFFSET_Y));
  // Center of the gold circle; offsets nudge left/right/up/down from that point.
  const cx = Math.round(width * GOLD_CIRCLE_CX) + offsetX;
  const cy = Math.round(height * GOLD_CIRCLE_CY) + offsetY;
  const scale = width / 576;
  const defaultSize = Math.round(DEFAULT_COVER_FONT_SIZE * scale);
  const fontSize = Math.round(clampNumber(fontSizeInput, 18, 96, defaultSize));
  const lineSpacing = clampNumber(lineSpacingInput, 0.8, 2.5, DEFAULT_COVER_LINE_SPACING);
  const lineGap = Math.round(fontSize * lineSpacing);
  // Optical vertical center for SVG baseline text inside the circle.
  const startY = cy - (((lines.length - 1) * lineGap) / 2) + (fontSize * 0.32);
  const stroke = Math.max(1.5, Math.round(width * 0.0038));
  const gold = "#C9A227";
  const fontUrl = String(fontPath).replace(/\\/g, "/");

  const textLines = lines.map((line, index) => {
    const y = Math.round(startY + (index * lineGap));
    return `
      <text
        x="${cx}"
        y="${y}"
        text-anchor="middle"
        dominant-baseline="alphabetic"
        font-family="CoverThai"
        font-size="${fontSize}"
        font-weight="400"
        fill="#111111"
        style="paint-order: stroke fill; stroke: ${gold}; stroke-width: ${stroke}px; stroke-linejoin: round;"
      >${escapeXml(line)}</text>
    `;
  }).join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @font-face {
        font-family: 'CoverThai';
        src: url('file://${fontUrl}');
        font-weight: 400;
        font-style: normal;
      }
    </style>
  </defs>
  ${textLines}
</svg>`;
}

export async function createCoverFromTemplate({ buffer, title, theme }) {
  const image = sharp(buffer);
  const metadata = await image.metadata();
  const width = metadata.width || 1024;
  const height = metadata.height || 1536;
  const overlay = Buffer.from(buildOverlaySvg({ width, height, title, theme }));

  return image
    .composite([{ input: overlay }])
    .png()
    .toBuffer();
}

export async function createCircleCoverFromTemplate({
  buffer,
  title,
  fontPath,
  fontId,
  fontSize,
  lineSpacing,
  offsetX,
  offsetY,
} = {}) {
  const image = sharp(buffer);
  const metadata = await image.metadata();
  const width = metadata.width || 576;
  const height = metadata.height || 1024;
  let resolvedFont = fontPath;
  let resolvedFontMeta = null;
  if (!resolvedFont) {
    resolvedFontMeta = await resolveFontById(fontId);
    resolvedFont = resolvedFontMeta?.path || await resolveFontPath();
  }
  if (!resolvedFont) {
    throw new Error("ไม่พบฟอนต์ไทยในโฟลเดอร์ fonts/");
  }
  const resolvedOffsetX = Math.round(clampNumber(offsetX, -300, 300, DEFAULT_COVER_OFFSET_X));
  const resolvedOffsetY = Math.round(clampNumber(offsetY, -400, 400, DEFAULT_COVER_OFFSET_Y));
  const overlay = Buffer.from(buildCircleTitleSvg({
    width,
    height,
    title,
    fontPath: resolvedFont,
    fontSize,
    lineSpacing,
    offsetX: resolvedOffsetX,
    offsetY: resolvedOffsetY,
  }));

  const imageBuffer = await image
    .composite([{ input: overlay }])
    .png()
    .toBuffer();

  return {
    imageBuffer,
    fontUsed: resolvedFontMeta?.label || fontLabel(resolvedFont),
    fontId: resolvedFontMeta?.id || fontId || DEFAULT_COVER_FONT_ID,
    fontPath: resolvedFont,
    width,
    height,
    fontSize: Math.round(clampNumber(fontSize, 18, 96, Math.round(DEFAULT_COVER_FONT_SIZE * (width / 576)))),
    lineSpacing: clampNumber(lineSpacing, 0.8, 2.5, DEFAULT_COVER_LINE_SPACING),
    offsetX: resolvedOffsetX,
    offsetY: resolvedOffsetY,
  };
}

async function createCoverViaOpenAI({ templateBuffer, title, apiKey, fontSize, lineSpacing }) {
  const lines = splitTitle(title);
  const titleBlock = lines.join("\n");
  const prompt = [
    "Edit this cover template image.",
    "Add ONLY the following Thai title text inside the empty cream center of the large gold circular frame.",
    "Do not change, redraw, move, crop, or restyle any other part of the image.",
    "Keep the exact same canvas size and every existing element (monk photo, novice, dog, banners, lotus ornaments, background).",
    "Text requirements:",
    "- Exact wording and line breaks:",
    titleBlock,
    "- Centered horizontally and vertically in the middle of the gold circle / image",
    "- Font style: Google Sans Thai regular (NOT bold), looped Thai heads if possible",
    `- Approximate font size relative to canvas: ${fontSize || DEFAULT_COVER_FONT_SIZE}px on a 576px-wide template`,
    `- Line spacing multiplier about ${lineSpacing || DEFAULT_COVER_LINE_SPACING}`,
    "- Fill color: solid black",
    "- Effect: thin subtle gold outline / soft gold glow around the letters",
    "- Multi-line, balanced spacing, no extra decorative text",
    "Return a finished cover image with the title placed only in the circle.",
  ].join("\n");

  const form = new FormData();
  form.set("model", "gpt-image-1");
  form.set("prompt", prompt);
  form.set("n", "1");
  form.set("size", "1024x1536");
  form.set("quality", "high");
  const blob = new Blob([templateBuffer], { type: "image/png" });
  form.set("image", blob, "cover-template.png");

  const response = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `OpenAI Images API failed (${response.status})`;
    throw new Error(message);
  }

  const b64 = payload?.data?.[0]?.b64_json;
  if (!b64) {
    throw new Error("OpenAI Images API ไม่ได้คืนรูปภาพ");
  }

  let imageBuffer = Buffer.from(b64, "base64");
  const meta = await sharp(imageBuffer).metadata();
  const templateMeta = await sharp(templateBuffer).metadata();
  if (
    templateMeta.width
    && templateMeta.height
    && (meta.width !== templateMeta.width || meta.height !== templateMeta.height)
  ) {
    imageBuffer = await sharp(imageBuffer)
      .resize(templateMeta.width, templateMeta.height, { fit: "fill" })
      .png()
      .toBuffer();
  }

  return imageBuffer;
}

async function saveCoverLocally({ imageBuffer, title }) {
  await fs.mkdir(COVER_OUTPUT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${safeFilename(title)}-${stamp}.png`;
  const localPath = path.join(COVER_OUTPUT_DIR, filename);
  await fs.writeFile(localPath, imageBuffer);
  return {
    filename,
    localPath,
    url: `/api/covers/file/${encodeURIComponent(filename)}`,
  };
}

export async function generateStep5Cover({
  title,
  preferOpenAI = false,
  fontId,
  fontSize,
  lineSpacing,
  offsetX,
  offsetY,
} = {}) {
  const cleanTitle = normalizeCoverTitle(title);
  if (!cleanTitle) {
    throw new Error("กรุณาใส่ชื่อเรื่องหน้าปก");
  }

  const templateBuffer = await fs.readFile(COVER_TEMPLATE_PATH);
  const meta = await sharp(templateBuffer).metadata();
  const width = meta.width || 576;
  const resolvedFontSize = Math.round(
    clampNumber(fontSize, 18, 96, Math.round(DEFAULT_COVER_FONT_SIZE * (width / 576))),
  );
  const resolvedLineSpacing = clampNumber(lineSpacing, 0.8, 2.5, DEFAULT_COVER_LINE_SPACING);
  const resolvedOffsetX = Math.round(clampNumber(offsetX, -300, 300, DEFAULT_COVER_OFFSET_X));
  const resolvedOffsetY = Math.round(clampNumber(offsetY, -400, 400, DEFAULT_COVER_OFFSET_Y));

  let imageBuffer = null;
  let engine = "local";
  let fontUsed = "";
  let resolvedFontId = fontId || DEFAULT_COVER_FONT_ID;
  let openaiError = "";

  // Prefer local render when size/spacing/position/font controls matter.
  if (preferOpenAI) {
    const apiKey = await resolveOpenAIKey();
    if (apiKey) {
      try {
        imageBuffer = await createCoverViaOpenAI({
          templateBuffer,
          title: cleanTitle,
          apiKey,
          fontSize: resolvedFontSize,
          lineSpacing: resolvedLineSpacing,
        });
        engine = "openai";
        fontUsed = "OpenAI gpt-image-1 (prompt: Google Sans Thai regular)";
      } catch (error) {
        openaiError = error.message || String(error);
      }
    }
  }

  if (!imageBuffer) {
    const local = await createCircleCoverFromTemplate({
      buffer: templateBuffer,
      title: cleanTitle,
      fontId: resolvedFontId,
      fontSize: resolvedFontSize,
      lineSpacing: resolvedLineSpacing,
      offsetX: resolvedOffsetX,
      offsetY: resolvedOffsetY,
    });
    imageBuffer = local.imageBuffer;
    engine = "local";
    fontUsed = `${local.fontUsed} · regular`;
    resolvedFontId = local.fontId || resolvedFontId;
  }

  const saved = await saveCoverLocally({ imageBuffer, title: cleanTitle });

  return {
    cleanTitle,
    engine,
    fontUsed,
    fontId: resolvedFontId,
    fontSize: resolvedFontSize,
    lineSpacing: resolvedLineSpacing,
    offsetX: resolvedOffsetX,
    offsetY: resolvedOffsetY,
    openaiError: openaiError || undefined,
    templatePath: COVER_TEMPLATE_PATH,
    ...saved,
    imageBase64: imageBuffer.toString("base64"),
    mimeType: "image/png",
  };
}

export async function createAndUploadCover({ buffer, title, theme }) {
  const imageBuffer = await createCoverFromTemplate({ buffer, title, theme });
  const cleanTitle = normalizeCoverTitle(title) || "ชื่อเรื่อง";
  const stored = await uploadImageBuffer({
    buffer: imageBuffer,
    title: cleanTitle,
    contentType: "image/png",
    extension: "png",
    folder: "covers",
  });

  return {
    ...stored,
    cleanTitle,
    imageBase64: imageBuffer.toString("base64"),
    mimeType: "image/png",
  };
}
