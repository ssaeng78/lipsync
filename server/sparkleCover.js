import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";
import { COVER_OUTPUT_DIR } from "./covers.js";

export const COVER_SPARKLE_DURATION_SEC = 2;
export const COVER_SPARKLE_FPS = 25;
const STAR_SPRITE_SIZE = 128;
const STAR_COUNT = 4;

function even(value) {
  const size = Math.max(2, Math.round(Number(value) || 2));
  return size % 2 === 0 ? size : size + 1;
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn("ffmpeg", args);
    let stderrOutput = "";
    ffmpeg.stderr.on("data", (data) => {
      stderrOutput += data.toString();
    });
    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg exited with code ${code}. Error: ${stderrOutput.slice(-500)}`));
    });
    ffmpeg.on("error", reject);
  });
}

function pickStarLayout(width, height) {
  const minSide = Math.min(width, height);
  const slots = [
    { fx: 0.11, fy: 0.10 },
    { fx: 0.88, fy: 0.18 },
    { fx: 0.09, fy: 0.50 },
    { fx: 0.86, fy: 0.68 },
  ];
  let seed = (width * 73856093) ^ (height * 19349663);
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return slots.slice(0, STAR_COUNT).map((slot) => {
    const size = even(Math.max(88, Math.round((0.16 + next() * 0.05) * minSide)));
    const x = Math.round(width * (slot.fx + (next() - 0.5) * 0.04) - size / 2);
    const y = Math.round(height * (slot.fy + (next() - 0.5) * 0.03) - size / 2);
    return {
      x: Math.max(6, Math.min(width - size - 6, x)),
      y: Math.max(6, Math.min(height - size - 6, y)),
      size,
      ph: +(next() * 6.2832).toFixed(3),
      rate: +(5.8 + next() * 3.4).toFixed(2),
    };
  });
}

function starArmWidth(along, armLen, coreW, tipW) {
  const t = Math.min(1, Math.max(0, along / armLen));
  const eased = t * t;
  return coreW * (1 - eased) + tipW * eased;
}

async function writeStarSprite(filePath) {
  const size = STAR_SPRITE_SIZE;
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const arm = size * 0.47;
  const coreW = size * 0.135;
  const tipW = size * 0.018;
  const coreR = size * 0.09;
  const glowR = size * 0.52;
  const pixels = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const ax = Math.abs(dx);
      const ay = Math.abs(dy);
      const rd = Math.hypot(dx, dy);
      const horizW = starArmWidth(ax, arm, coreW, tipW);
      const vertW = starArmWidth(ay, arm, coreW, tipW);
      const onHoriz = ax <= arm && ay <= horizW;
      const onVert = ay <= arm && ax <= vertW;
      let shape = 0;
      if (onHoriz) {
        const edge = 1 - ay / Math.max(horizW, 0.001);
        shape = Math.max(shape, Math.pow(Math.max(0, edge), 0.55) * (1 - ax / arm * 0.12));
      }
      if (onVert) {
        const edge = 1 - ax / Math.max(vertW, 0.001);
        shape = Math.max(shape, Math.pow(Math.max(0, edge), 0.55) * (1 - ay / arm * 0.12));
      }
      if (rd < coreR) {
        shape = Math.max(shape, Math.pow(1 - rd / coreR, 0.35));
      }
      const glow = rd < glowR ? Math.pow(1 - rd / glowR, 1.85) * 0.72 : 0;
      const alphaF = Math.min(1, shape * 1.08 + glow);
      const gold = Math.min(1, rd / (size * 0.11));
      const i = (y * size + x) * 4;
      pixels[i] = 255;
      pixels[i + 1] = Math.round(255 - gold * 18);
      pixels[i + 2] = Math.round(255 - gold * 92);
      pixels[i + 3] = Math.max(0, Math.min(255, Math.round(alphaF * 255)));
    }
  }
  await sharp(pixels, { raw: { width: size, height: size, channels: 4 } }).png().toFile(filePath);
}

/**
 * A few large 4-point gold stars, each a scaled sprite that twinkles on its own.
 */

export function buildSparkleFilterComplex(stars, { width, height, fps }) {
  const w = even(width);
  const h = even(height);
  const fpsStr = String(fps);
  const parts = [
    `[0:v]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${fpsStr},format=rgba[base]`,
  ];
  stars.forEach((star, index) => {
    const size = even(star.size);
    parts.push(
      `[1:v]format=rgba,scale=${size}:${size}:flags=lanczos,geq=r='min(255,r(X,Y)*1.12)':g='min(255,g(X,Y)*1.06)':b='min(255,b(X,Y)+8)':a='min(255,alpha(X,Y)*(0.4+1.85*pow(0.5+0.5*sin(T*${star.rate}+${star.ph}),5)))'[s${index}]`,
    );
  });
  stars.forEach((star, index) => {
    const prev = index === 0 ? "base" : `b${index - 1}`;
    const next = index === stars.length - 1 ? "outv" : `b${index}`;
    const format = index === stars.length - 1 ? ",format=yuv420p" : "";
    parts.push(`[${prev}][s${index}]overlay=${star.x}:${star.y}${format}[${next}]`);
  });
  return parts.join(";");
}

export function buildSparkleStillMp4Args(imagePath, spritePath, outputPath, {
  width,
  height,
  fps = COVER_SPARKLE_FPS,
  duration = COVER_SPARKLE_DURATION_SEC,
  stars,
} = {}) {
  const fpsStr = String(fps);
  return [
    "-y",
    "-loop", "1",
    "-t", String(duration),
    "-framerate", fpsStr,
    "-i", imagePath,
    "-loop", "1",
    "-t", String(duration),
    "-framerate", fpsStr,
    "-i", spritePath,
    "-filter_complex",
    buildSparkleFilterComplex(stars, { width, height, fps }),
    "-map", "[outv]",
    "-an",
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "23",
    "-pix_fmt", "yuv420p",
    "-r", fpsStr,
    "-movflags", "+faststart",
    outputPath,
  ];
}

export async function renderCoverSparkleMp4FromBuffer(imageBuffer, pngFilename, {
  outputPath: customOutputPath,
  width: targetWidth,
  height: targetHeight,
} = {}) {
  let buffer = imageBuffer;
  if (targetWidth && targetHeight) {
    buffer = await sharp(imageBuffer)
      .resize(even(targetWidth), even(targetHeight), {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 1 },
      })
      .png()
      .toBuffer();
  }
  const meta = await sharp(buffer).metadata();
  const width = even(targetWidth || meta.width || 576);
  const height = even(targetHeight || meta.height || 1024);
  const stamp = Date.now();
  const baseName = String(pngFilename || "cover.png").replace(/\.png$/i, "");
  const videoFilename = `${baseName}-sparkle.mp4`;
  await fs.promises.mkdir(COVER_OUTPUT_DIR, { recursive: true });
  const imagePath = path.join("/tmp", `cover-sparkle-in-${stamp}.png`);
  const spritePath = path.join("/tmp", `cover-star-sprite-${stamp}.png`);
  const outputPath = customOutputPath || path.join(COVER_OUTPUT_DIR, videoFilename);
  const stars = pickStarLayout(width, height);
  await fs.promises.writeFile(imagePath, buffer);
  await writeStarSprite(spritePath);
  try {
    await runFfmpeg(buildSparkleStillMp4Args(imagePath, spritePath, outputPath, {
      width,
      height,
      fps: COVER_SPARKLE_FPS,
      duration: COVER_SPARKLE_DURATION_SEC,
      stars,
    }));
    const videoBuffer = await fs.promises.readFile(outputPath);
    return {
      videoFilename: path.basename(outputPath),
      videoPath: outputPath,
      videoBase64: videoBuffer.toString("base64"),
      videoMimeType: "video/mp4",
      duration: COVER_SPARKLE_DURATION_SEC,
    };
  } finally {
    for (const tempPath of [imagePath, spritePath]) {
      try {
        if (fs.existsSync(tempPath)) await fs.promises.unlink(tempPath);
      } catch {
        // ignore temp cleanup
      }
    }
  }
}
