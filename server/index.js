import express from "express";
import archiver from "archiver";
import cors from "cors";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { appendSheetTask, ensureSheetHeaders, readSheetTasks, updateSheetTask } from "./sheets.js";
import { syncPendingTasks } from "./processor.js";
import { deleteTask, getTask, listTasks, upsertTask } from "./taskStore.js";
import {
  COVER_OUTPUT_DIR,
  createAndUploadCover,
  generateStep5Cover,
  listCoverFonts,
} from "./covers.js";
import { generateElevenLabsSpeech } from "./elevenlabs.js";
import { generateDharmaScripts } from "./scripts.js";
import { getRunningHubStatus, normalizeLongestSide, startRunningHubLipSync, uploadRunningHubFile } from "./runninghub.js";
import { storedObjectExists, streamStoredObject } from "./storage.js";
import fs from "node:fs";
import { exec, spawn } from "node:child_process";
import util from "node:util";
import sharp from "sharp";

const execPromise = util.promisify(exec);
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 80 * 1024 * 1024 } });
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicPath = path.resolve(__dirname, "..", "public");

const RUNNINGHUB_ACTIVE = new Set([
  "PENDING",
  "QUEUED",
  "CREATE",
  "CREATED",
  "WAITING",
  "RUNNING",
  "PROCESSING",
]);
const RUNNINGHUB_COMPLETE = new Set(["SUCCESS", "COMPLETED", "FINISHED", "DONE"]);

function isRunningHubActiveStatus(status) {
  return RUNNINGHUB_ACTIVE.has(String(status || "").toUpperCase());
}

function isRunningHubCompleteStatus(status) {
  return RUNNINGHUB_COMPLETE.has(String(status || "").toUpperCase());
}

async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function confirmRunningHubAccepted({ taskId, apiKey, attempts = 4, delayMs = 1500 }) {
  let lastStatus = "";
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      lastStatus = await getRunningHubStatus(taskId, { apiKey });
      if (isRunningHubActiveStatus(lastStatus) || isRunningHubCompleteStatus(lastStatus)) {
        return lastStatus;
      }
      if (String(lastStatus || "").toUpperCase() === "FAILED") {
        return lastStatus;
      }
    } catch (error) {
      if (attempt === attempts - 1) throw error;
    }
    if (attempt < attempts - 1) await sleep(delayMs);
  }
  return lastStatus;
}

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/defaults", (_req, res) => {
  res.json({
    elevenlabsApiKey: config.elevenlabsApiKey || "",
    elevenlabsVoiceId: config.elevenlabsVoiceId || "MiSKw9muNFCARAc67m5w",
    runninghubApiKey: config.runninghubApiKey || "",
    runninghubWebappId: config.runninghubWebappId || "1958603650090299393",
    schedulerSecret: config.schedulerSecret || "",
  });
});

app.get("/api/tasks", async (_req, res, next) => {
  try {
    const [sheetTasks, storedTasks] = await Promise.all([
      readSheetTasks().catch((error) => {
        console.warn(`readSheetTasks failed: ${error.message}`);
        return [];
      }),
      listTasks().catch((error) => {
        console.warn(`listTasks failed: ${error.message}`);
        return [];
      }),
    ]);

    const byTaskId = new Map();
    for (const task of storedTasks) {
      const id = task.taskId || task.id;
      if (!id) continue;
      byTaskId.set(id, { ...task, taskId: id });
    }
    for (const task of sheetTasks) {
      const saved = byTaskId.get(task.taskId) || {};
      byTaskId.set(task.taskId, {
        ...saved,
        ...task,
        finalName: saved.finalName || task.fileName || saved.fileName,
      });
    }

    const mergedTasks = [...byTaskId.values()]
      .filter((task) => String(task.status || "").toLowerCase() !== "hidden")
      .map((task) => {
        const merged = { ...task };
        if (merged.storageObject || merged.localMp4Path) {
          merged.downloadUrl = `/api/download/${encodeURIComponent(task.taskId)}`;
        }
        return merged;
      })
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));

    res.json({
      sheetTasks: mergedTasks,
      firestoreTasks: storedTasks,
      localMode: sheetTasks.length === 0,
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/tts", async (req, res, next) => {
  try {
    const audio = await generateElevenLabsSpeech({
      text: req.body.text,
      apiKey: req.body.apiKey,
      voiceId: req.body.voiceId,
    });
    res.json({
      model: "eleven_v3",
      mimeType: "audio/mpeg",
      audioBase64: audio.toString("base64"),
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/scripts/generate", async (req, res, next) => {
  try {
    const result = await generateDharmaScripts({
      text: req.body?.text,
      apiKey: req.body?.apiKey,
    });
    res.json(result);
  } catch (error) {
    if (error?.status) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    next(error);
  }
});

app.get("/api/covers/fonts", async (_req, res, next) => {
  try {
    const fonts = await listCoverFonts();
    res.json({
      fonts: fonts.map(({ id, label, file, default: isDefault }) => ({
        id,
        label,
        file,
        default: Boolean(isDefault),
      })),
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/covers/file/:filename", async (req, res, next) => {
  try {
    const filename = path.basename(String(req.params.filename || ""));
    if (!filename || filename !== req.params.filename || !/\.png$/i.test(filename)) {
      res.status(400).json({ error: "invalid cover filename." });
      return;
    }
    const filePath = path.join(COVER_OUTPUT_DIR, filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: "cover not found." });
      return;
    }
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "private, max-age=3600");
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    next(error);
  }
});

app.post("/api/covers", upload.single("template"), async (req, res, next) => {
  try {
    const template = req.file;
    const title = String(req.body.title || "").trim();
    const theme = String(req.body.theme || "cool").trim();
    const mode = String(req.body.mode || "").trim().toLowerCase();
    const preferOpenAI = String(req.body.preferOpenAI || "0") === "1";
    const fontSize = req.body.fontSize;
    const lineSpacing = req.body.lineSpacing;
    const fontId = req.body.fontId;
    const offsetX = req.body.offsetX;
    const offsetY = req.body.offsetY;

    if (!title) {
      res.status(400).json({ error: "title is required." });
      return;
    }

    // Step 5 default: permanent blank cover template + local composite (controls) / optional OpenAI.
    if (!template || mode === "step5" || mode === "circle") {
      const result = await generateStep5Cover({
        title,
        preferOpenAI,
        fontId,
        fontSize,
        lineSpacing,
        offsetX,
        offsetY,
      });
      res.status(201).json(result);
      return;
    }

    const result = await createAndUploadCover({
      buffer: template.buffer,
      title,
      theme,
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

app.post("/api/lipsync", upload.fields([
  { name: "image", maxCount: 1 },
  { name: "audio", maxCount: 1 },
]), async (req, res, next) => {
  try {
    const image = req.files?.image?.[0];
    const audio = req.files?.audio?.[0];
    const runninghubApiKey = String(req.body.runninghubApiKey || config.runninghubApiKey || "").trim();
    const appId = String(req.body.appId || config.runninghubWebappId || "").trim();
    const title = String(req.body.title || "RunningHub lipsync").trim();
    const frames = Number(req.body.frames || 1992);
    const longestSide = normalizeLongestSide(req.body.longestSide);

    if (!image) {
      res.status(400).json({ error: "image is required." });
      return;
    }
    if (!audio) {
      res.status(400).json({ error: "audio is required." });
      return;
    }
    if (!runninghubApiKey) {
      res.status(400).json({ error: "RunningHub API key is required." });
      return;
    }

    const [imageName, audioName] = await Promise.all([
      uploadRunningHubFile({
        buffer: image.buffer,
        filename: image.originalname || "reference.png",
        mimeType: image.mimetype,
        apiKey: runninghubApiKey,
      }),
      uploadRunningHubFile({
        buffer: audio.buffer,
        filename: audio.originalname || "narration.mp3",
        mimeType: audio.mimetype || "audio/mpeg",
        apiKey: runninghubApiKey,
      }),
    ]);

    const runninghubTask = await startRunningHubLipSync({
      apiKey: runninghubApiKey,
      appId,
      imageName,
      audioName,
      frames,
      longestSide,
    });
    const taskId = runninghubTask.taskId;
    if (!taskId) throw new Error("RunningHub did not return taskId.");

    let runningHubStatus = runninghubTask.taskStatus || runninghubTask.status || "";
    try {
      runningHubStatus = await confirmRunningHubAccepted({
        taskId,
        apiKey: runninghubApiKey,
      }) || runningHubStatus;
    } catch (error) {
      console.warn(`Could not confirm RunningHub status for ${taskId}:`, error.message);
    }
    const accepted = Boolean(taskId) && (
      isRunningHubActiveStatus(runningHubStatus)
      || isRunningHubCompleteStatus(runningHubStatus)
      || !runningHubStatus
    );
    const status = accepted ? "running" : "pending";
    const message = accepted
      ? "RunningHub รับงานแล้ว กำลังทำงานอยู่"
      : `Submitted. RunningHub status: ${runningHubStatus || "unknown"}`;

    await appendSheetTask({ taskId, fileName: "auto-date-title.mp4", status, message: title }).catch((error) => {
      console.warn(`Could not append sheet task ${taskId}:`, error.message);
    });
    await upsertTask({
      taskId,
      title,
      fileName: "auto-date-title.mp4",
      status,
      runninghubApiKey,
      runninghubBaseUrl: config.runninghubBaseUrl,
      appId,
      imageName,
      audioName,
      frames,
      longestSide,
      runningHubStatus,
      message,
    }).catch((error) => {
      console.warn(`Could not upsert task ${taskId}:`, error.message);
    });

    res.status(201).json({
      taskId,
      status,
      title,
      longestSide,
      runningHubStatus,
      accepted,
      message,
      billTaskUrl: "https://www.runninghub.ai/call-api/bill-task?tab=detail",
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/tasks/:taskId/runninghub-status", async (req, res, next) => {
  try {
    const taskId = String(req.params.taskId || "").trim();
    if (!taskId) {
      res.status(400).json({ error: "taskId is required." });
      return;
    }

    let savedTask = null;
    try {
      savedTask = await getTask(taskId);
    } catch (error) {
      console.warn(`Could not load saved task ${taskId}:`, error.message);
    }

    const apiKey = String(
      req.query.apiKey || savedTask?.runninghubApiKey || config.runninghubApiKey || ""
    ).trim();
    if (!apiKey) {
      res.status(400).json({ error: "RunningHub API key is required." });
      return;
    }

    const runningHubStatus = await getRunningHubStatus(taskId, {
      apiKey,
      baseUrl: savedTask?.runninghubBaseUrl || config.runninghubBaseUrl,
    });
    const accepted = isRunningHubActiveStatus(runningHubStatus);
    const completed = isRunningHubCompleteStatus(runningHubStatus);
    const failed = String(runningHubStatus || "").toUpperCase() === "FAILED";
    const message = failed
      ? "RunningHub รายงานว่างานล้มเหลว"
      : completed
        ? "RunningHub ทำงานเสร็จแล้ว"
        : accepted
          ? "RunningHub รับงานแล้ว กำลังทำงานอยู่"
          : `RunningHub status: ${runningHubStatus || "unknown"}`;

    if (savedTask) {
      try {
        await upsertTask({
          ...savedTask,
          status: failed ? "failed" : completed ? savedTask.status : accepted ? "running" : savedTask.status,
          runningHubStatus,
          message,
        });
      } catch (error) {
        console.warn(`Could not update saved task ${taskId}:`, error.message);
      }
    }

    res.json({
      taskId,
      runningHubStatus,
      accepted,
      completed,
      failed,
      message,
      billTaskUrl: "https://www.runninghub.ai/call-api/bill-task?tab=detail",
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/tasks", async (req, res, next) => {
  try {
    const taskId = String(req.body.taskId || "").trim();
    const fileName = String(req.body.fileName || "").trim();
    if (!taskId || !fileName) {
      res.status(400).json({ error: "taskId and fileName are required." });
      return;
    }

    await appendSheetTask({ taskId, fileName, status: "pending" });
    await upsertTask({ taskId, fileName, status: "pending", message: "Added from local frontend." });
    res.status(201).json({ taskId, fileName, status: "pending" });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/tasks/:taskId", async (req, res, next) => {
  try {
    const taskId = String(req.params.taskId || "").trim();
    if (!taskId) {
      res.status(400).json({ error: "taskId is required." });
      return;
    }

    const rows = await readSheetTasks().catch(() => []);
    const row = rows.find((entry) => entry.taskId === taskId);
    if (row) {
      await updateSheetTask(row.rowIndex, {
        status: "hidden",
        updatedAt: new Date().toISOString(),
        message: row.message || "Hidden from frontend history.",
      });
    }

    const saved = await getTask(taskId);
    if (saved) {
      await upsertTask({
        ...saved,
        status: "hidden",
        message: saved.message || "Hidden from frontend history.",
      });
    }
    await deleteTask(taskId);
    res.json({ taskId, deletedFromHistory: true, fileDeleted: false });
  } catch (error) {
    next(error);
  }
});

app.post("/api/sync", async (req, res, next) => {
  try {
    if (config.schedulerSecret && req.get("x-scheduler-secret") !== config.schedulerSecret) {
      res.status(401).json({ error: "Unauthorized scheduler request." });
      return;
    }

    await ensureSheetHeaders().catch((error) => {
      console.warn(`ensureSheetHeaders skipped: ${error.message}`);
    });
    const results = await syncPendingTasks();
    res.json({ checkedAt: new Date().toISOString(), results });
  } catch (error) {
    next(error);
  }
});

app.get("/api/download/:taskId", async (req, res, next) => {
  try {
    const taskId = String(req.params.taskId || "").trim();
    if (!taskId) {
      res.status(400).json({ error: "taskId is required." });
      return;
    }

    const task = await getTask(taskId);
    if (task?.localMp4Path && fs.existsSync(task.localMp4Path)) {
      const filename = task.finalName || task.fileName || path.basename(task.localMp4Path);
      res.setHeader("Content-Type", "video/mp4");
      res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`);
      fs.createReadStream(task.localMp4Path).on("error", next).pipe(res);
      return;
    }

    if (!task?.storageObject) {
      res.status(404).json({ error: "No downloadable file found for this task." });
      return;
    }

    const { metadata, stream } = await streamStoredObject({
      bucketName: task.storageBucket || config.gcsBucket,
      objectName: task.storageObject,
    });

    const filename = task.finalName || task.fileName || path.basename(task.storageObject);
    res.setHeader("Content-Type", metadata.contentType || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`);
    if (metadata.size) res.setHeader("Content-Length", metadata.size);
    stream.on("error", next);
    stream.pipe(res);
  } catch (error) {
    next(error);
  }
});

app.post("/api/download-bulk", async (req, res, next) => {
  try {
    const taskIds = Array.isArray(req.body?.taskIds)
      ? req.body.taskIds.map((value) => String(value || "").trim()).filter(Boolean)
      : [];

    if (taskIds.length === 0) {
      res.status(400).json({ error: "taskIds are required." });
      return;
    }

    const tasks = (await Promise.all(taskIds.map((taskId) => getTask(taskId))))
      .filter((task) => task && (task.storageObject || (task.localMp4Path && fs.existsSync(task.localMp4Path))));

    if (tasks.length === 0) {
      res.status(404).json({ error: "No downloadable files found." });
      return;
    }

    const date = new Date();
    const zipName = `runninghub-download-${date.toISOString().slice(0, 10)}.zip`;
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(zipName)}`);

    const archive = archiver("zip", { zlib: { level: 9 } });
    archive.on("error", next);
    archive.pipe(res);

    for (const task of tasks) {
      const filename = task.finalName || task.fileName || `${task.taskId}.mp4`;
      if (task.localMp4Path && fs.existsSync(task.localMp4Path)) {
        archive.file(task.localMp4Path, { name: filename });
        continue;
      }

      const objectName = task.storageObject;
      const bucketName = task.storageBucket || config.gcsBucket;
      const exists = await storedObjectExists({ bucketName, objectName });
      if (!exists) continue;

      const { stream } = await streamStoredObject({ bucketName, objectName });
      archive.append(stream, { name: filename });
    }

    await archive.finalize();
  } catch (error) {
    next(error);
  }
});

function formatSrtTime(seconds) {
  const date = new Date(null);
  date.setSeconds(seconds);
  const ms = Math.floor((seconds % 1) * 1000).toString().padStart(3, "0");
  const timeString = date.toISOString().slice(11, 19);
  return `${timeString},${ms}`;
}

function generateSrt(text, duration) {
  let blocks = text.split(/\r?\n\r?\n/).map(b => b.trim()).filter(Boolean);
  if (blocks.length <= 1) {
    blocks = text.split(/\r?\n/).map(b => b.trim()).filter(Boolean);
  }
  
  if (blocks.length === 0) {
    return "";
  }
  
  const N = blocks.length;
  const chunkDuration = duration / N;
  let srtContent = "";
  
  for (let i = 0; i < N; i++) {
    const startSec = i * chunkDuration;
    const endSec = (i === N - 1) ? duration : (i + 1) * chunkDuration;
    
    const startTimeStr = formatSrtTime(startSec);
    const endTimeStr = formatSrtTime(endSec);
    
    srtContent += `${i + 1}\n`;
    srtContent += `${startTimeStr} --> ${endTimeStr}\n`;
    srtContent += `${blocks[i]}\n\n`;
  }
  
  return srtContent;
}

const progressMap = new Map();

app.get("/api/burn-subtitles-status/:id", (req, res) => {
  const id = req.params.id;
  const state = progressMap.get(id) || { progress: 0, status: "unknown" };
  res.json(state);
});

function splitTitleLines(title) {
  return String(title || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Visual length for Thai wrapping (grapheme clusters when available). */
function countVisualChars(text) {
  const value = String(text || "");
  try {
    return [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(value)].length;
  } catch {
    return Array.from(value).length;
  }
}

function sliceVisualChars(text, start, end) {
  const value = String(text || "");
  try {
    const parts = [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(value)].map((s) => s.segment);
    return parts.slice(start, end).join("");
  } catch {
    return Array.from(value).slice(start, end).join("");
  }
}

/**
 * Pack words into up to maxLines, preferring space breaks and balanced lengths.
 */
function packWordsIntoLines(words, maxLines, maxCharsPerLine) {
  if (words.length === 0) return [];
  if (maxLines <= 1 || words.length === 1) return [words.join(" ")];

  if (maxLines === 2) {
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const left = words.slice(0, i).join(" ");
      const right = words.slice(i).join(" ");
      const leftLen = countVisualChars(left);
      const rightLen = countVisualChars(right);
      const overflow =
        Math.max(0, leftLen - maxCharsPerLine) + Math.max(0, rightLen - maxCharsPerLine);
      const balance = Math.abs(leftLen - rightLen);
      const score = overflow * 1000 + balance;
      if (!best || score < best.score) best = { score, lines: [left, right] };
    }
    return best ? best.lines : [words.join(" ")];
  }

  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (countVisualChars(next) <= maxCharsPerLine || current.length === 0) {
      current = next;
      continue;
    }
    lines.push(current);
    current = word;
    if (lines.length >= maxLines - 1) {
      const rest = [current, ...words.slice(words.indexOf(word) + 1)].join(" ");
      lines.push(rest);
      return lines.slice(0, maxLines);
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function splitGraphemesIntoLines(text, maxLines, maxCharsPerLine) {
  const total = countVisualChars(text);
  if (total <= maxCharsPerLine || maxLines <= 1) return [text];

  const lineCount = Math.min(maxLines, Math.max(2, Math.ceil(total / maxCharsPerLine)));
  const base = Math.ceil(total / lineCount);
  const lines = [];
  let offset = 0;
  for (let i = 0; i < lineCount; i++) {
    const remaining = lineCount - i;
    const take = i === lineCount - 1 ? total - offset : Math.min(base, total - offset - (remaining - 1));
    lines.push(sliceVisualChars(text, offset, offset + take));
    offset += take;
  }
  return lines.filter(Boolean);
}

function wrapSingleTitleLine(text, { maxLines = 2, maxCharsPerLine = 18 } = {}) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return [];
  if (countVisualChars(trimmed) <= maxCharsPerLine || maxLines <= 1) return [trimmed];

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return packWordsIntoLines(words, maxLines, maxCharsPerLine);
  }
  return splitGraphemesIntoLines(trimmed, maxLines, maxCharsPerLine);
}

/**
 * Auto-wrap title for the yellow highlight plaque.
 * Explicit Enter newlines are kept (capped); long single lines become ~2 lines.
 */
function wrapTitleForHighlight(title, { maxLines = 2, maxCharsPerLine = 18 } = {}) {
  const explicit = splitTitleLines(title);
  if (explicit.length === 0) return [];

  if (explicit.length > 1) {
    const lineBudget = Math.min(Math.max(maxLines, explicit.length), 3);
    const out = [];
    for (const line of explicit) {
      if (out.length >= lineBudget) break;
      const parts = wrapSingleTitleLine(line, {
        maxLines: lineBudget - out.length,
        maxCharsPerLine,
      });
      out.push(...parts);
    }
    return out.slice(0, lineBudget);
  }

  return wrapSingleTitleLine(explicit[0], { maxLines, maxCharsPerLine });
}

function getBrandFontPath(fontFilePath) {
  const brandFontCandidates = [
    path.join(__dirname, "..", "fonts", "GoogleSans-Variable.ttf"),
    path.join(__dirname, "..", "fonts", "NotoSansThai-Regular.ttf"),
    path.join(__dirname, "..", "fonts", "Tahoma.ttf"),
  ];
  return brandFontCandidates.find((candidate) => fs.existsSync(candidate)) || fontFilePath;
}

/** Regular-weight Thai looped-head (หัวกลม) sans for title highlight boxes — not Bold. */
function getTitleFontPath(fallbackFontPath) {
  // Prefer fonts with real Thai OpenType mark positioning (used via Sharp/SVG, not drawtext).
  const titleFontCandidates = [
    path.join(__dirname, "..", "fonts", "GoogleSans-Variable.ttf"),
    path.join(__dirname, "..", "fonts", "NotoSansThai-Regular.ttf"),
    path.join(__dirname, "..", "fonts", "Kanit-Regular.ttf"),
    path.join(__dirname, "..", "fonts", "AdirekSans-Regular.ttf"),
    path.join(__dirname, "..", "fonts", "Tahoma.ttf"),
    path.join(__dirname, "..", "fonts", "Thonburi.ttc"),
  ];
  return titleFontCandidates.find((candidate) => fs.existsSync(candidate)) || fallbackFontPath;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Pre-render title as ONE large yellow plaque (rounded rect) with wrapped lines inside.
 * Sharp/librsvg applies OpenType shaping so Thai upper vowels + tone marks do not collide
 * (FFmpeg drawtext/libfreetype on this host cannot).
 */
async function renderTitleHighlightBlockPng({
  lines,
  fontPath,
  fontSize,
  textColorRgb,
  boxColor = { r: 247, g: 215, b: 72, alpha: 1 },
  paddingX,
  paddingY,
  lineGap,
  maxWidth = null,
  borderRadius = null,
}) {
  const cleanLines = (Array.isArray(lines) ? lines : [lines])
    .map((line) => String(line || "").trim())
    .filter(Boolean);
  if (cleanLines.length === 0) {
    throw new Error("title lines required for highlight plaque");
  }

  const fontUrl = String(fontPath).replace(/\\/g, "/");
  const padX = Math.max(10, Math.round(paddingX));
  const padY = Math.max(12, Math.round(paddingY));
  const gap = Math.max(2, Math.round(lineGap ?? fontSize * 0.28));
  const fill = `rgb(${boxColor.r},${boxColor.g},${boxColor.b})`;

  async function renderAtSize(size) {
    const lineHeight = Math.round(size * 1.38);
    const longest = Math.max(...cleanLines.map((line) => countVisualChars(line)));
    const canvasW = Math.max(96, Math.ceil(size * Math.max(6, longest * 1.4)) + padX * 2);
    const canvasH = padY * 2 + cleanLines.length * lineHeight + Math.max(0, cleanLines.length - 1) * gap;
    const firstBaseline = padY + Math.round(size * 1.05);

    const textNodes = cleanLines
      .map((line, index) => {
        const y = firstBaseline + index * (lineHeight + gap);
        return `<text
    x="${padX}"
    y="${y}"
    font-family="TitleThai"
    font-size="${size}"
    font-weight="400"
    fill="${textColorRgb}"
  >${escapeXml(line)}</text>`;
      })
      .join("\n  ");

    // Pass 1: text only → trim to true ink bounds (Thai shaping).
    const measureSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${canvasW}" height="${canvasH}">
  <defs>
    <style>
      @font-face {
        font-family: 'TitleThai';
        src: url('file://${fontUrl}');
        font-weight: 400;
        font-style: normal;
      }
    </style>
  </defs>
  ${textNodes}
</svg>`;

    const trimmed = await sharp(Buffer.from(measureSvg))
      .ensureAlpha()
      .trim({ threshold: 1 })
      .png()
      .toBuffer({ resolveWithObject: true });

    const width = trimmed.info.width + padX * 2;
    const height = trimmed.info.height + padY * 2;
    const radius = Math.max(6, Math.round(borderRadius ?? Math.min(size * 0.28, Math.min(width, height) * 0.12)));

    const plaqueSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" rx="${radius}" ry="${radius}" fill="${fill}"/>
</svg>`;

    return sharp(Buffer.from(plaqueSvg))
      .composite([{ input: trimmed.data, left: padX, top: padY }])
      .png()
      .toBuffer({ resolveWithObject: true });
  }

  let size = Math.max(14, Math.round(fontSize));
  let rendered = await renderAtSize(size);
  if (maxWidth && Number.isFinite(maxWidth) && maxWidth > 40) {
    for (let attempt = 0; attempt < 8 && rendered.info.width > maxWidth; attempt++) {
      size = Math.max(14, Math.round(size * 0.9));
      rendered = await renderAtSize(size);
      if (size <= 14) break;
    }
  }
  return rendered;
}

function computeInstituteWindow(duration) {
  const targetStart = 22;
  const targetEnd = 35;
  const windowLen = targetEnd - targetStart;
  const fadeSec = 2;

  if (duration >= targetEnd) {
    return { start: targetStart, end: targetEnd, fade: fadeSec };
  }

  const end = duration;
  let start = Math.max(targetStart, end - windowLen);

  if (start >= end) {
    start = Math.max(0, end - windowLen);
  }

  const fade = Math.min(fadeSec, Math.max(0.5, (end - start) / 4));
  return { start, end, fade };
}

function buildFadeAlpha(startSec, endSec, fadeSec) {
  const start = startSec.toFixed(2);
  const end = endSec.toFixed(2);
  const fade = fadeSec.toFixed(2);
  return `if(lt(t-${start}\\,${fade})\\,(t-${start})/${fade}\\,if(lt(${end}-t\\,${fade})\\,(${end}-t)/${fade}\\,1))`;
}

function splitTextIntoSubtitleBlocks(text, maxLineLen = 35) {
  const segmenter = new Intl.Segmenter("th", { granularity: "word" });
  const segments = Array.from(segmenter.segment(text));
  const blocks = [];
  let currentLine = "";
  
  for (const segment of segments) {
    const word = segment.segment;
    if (!word) continue;
    if (word.includes("\n")) {
      if (currentLine.trim()) {
        blocks.push(currentLine.trim());
        currentLine = "";
      }
      continue;
    }
    
    if (currentLine.length + word.length > maxLineLen) {
      if (currentLine.trim()) {
        blocks.push(currentLine.trim());
      }
      if (word.length > maxLineLen) {
        let remWord = word;
        while (remWord.length > maxLineLen) {
          blocks.push(remWord.slice(0, maxLineLen).trim());
          remWord = remWord.slice(maxLineLen);
        }
        currentLine = remWord;
      } else {
        currentLine = word;
      }
    } else {
      currentLine += word;
    }
  }
  
  if (currentLine.trim()) {
    blocks.push(currentLine.trim());
  }
  
  return blocks.filter(Boolean);
}

app.post("/api/burn-subtitles", upload.single("video"), async (req, res, next) => {
  const videoFile = req.file;
  const text = String(req.body.text || "").trim();
  const titleRaw = String(req.body.title || "");
  const titleLines = splitTitleLines(titleRaw);
  const includeTitle = ["1", "true", "on", "yes"].includes(String(req.body.includeTitle || "0").toLowerCase());
  const includeSubtitle = ["1", "true", "on", "yes"].includes(String(req.body.includeSubtitle || "0").toLowerCase());
  const includeBrandText = ["1", "true", "on", "yes"].includes(String(req.body.includeBrandText || "0").toLowerCase());
  const includeInstituteText = ["1", "true", "on", "yes"].includes(String(req.body.includeInstituteText || "0").toLowerCase());
  const includeZoom = ["1", "true", "on", "yes"].includes(String(req.body.includeZoom || "0").toLowerCase());
  const zoomPercentRaw = parseFloat(req.body.zoomPercent);
  const zoomPercent = Number.isFinite(zoomPercentRaw) ? Math.min(300, Math.max(100, zoomPercentRaw)) : 125;
  const brandOverlayText = String(req.body.brandText || "เณรน้อย..ร้อยธรรม").trim() || "เณรน้อย..ร้อยธรรม";
  const instituteTextRaw = String(req.body.instituteText || "สถาบันวิปัสสนาวิชาลัย\nวัดมเหยงคณ์");
  const instituteLines = splitTitleLines(instituteTextRaw);
  const titleColorRaw = req.body.titleColor || "&H00000000";
  const fontColor = /^&H[0-9A-Fa-f]{8}$/.test(req.body.color) ? req.body.color : "&H00FFFFFF";
  const titleFontColor = /^&H[0-9A-Fa-f]{8}$/.test(titleColorRaw) ? titleColorRaw : "&H00000000";
  const fontSize = parseInt(req.body.size, 10) || 18;
  const fontName = /^[a-zA-Z0-9\s-]+$/.test(req.body.font) ? req.body.font : "Arial";
  const progressId = req.body.progressId || String(Date.now());
  
  if (!videoFile) {
    res.status(400).json({ error: "video file is required." });
    return;
  }
  if (!includeTitle && !includeSubtitle && !includeBrandText && !includeInstituteText) {
    res.status(400).json({ error: "เลือกอย่างน้อยหนึ่งอย่าง: ชื่อเรื่อง, ซับไตเติล, ข้อความเณรน้อยร้อยธรรม หรือข้อความสถาบันวิปัสสนาวิชาลัย" });
    return;
  }
  if (includeTitle && titleLines.length === 0) {
    res.status(400).json({ error: "title is required when includeTitle is enabled." });
    return;
  }
  if (includeSubtitle && !text) {
    res.status(400).json({ error: "subtitle text is required when includeSubtitle is enabled." });
    return;
  }
  if (includeInstituteText && instituteLines.length === 0) {
    res.status(400).json({ error: "institute text is required when includeInstituteText is enabled." });
    return;
  }
  
  const id = Date.now();
  const inputPath = path.join("/tmp", `input-${id}.mp4`);
  const outputPath = path.join("/tmp", `output-${id}.mp4`);
  const textFilesToCleanup = [];
  
  try {
    await fs.promises.writeFile(inputPath, videoFile.buffer);
    
    let duration = 10.0;
    let width = 832;
    let height = 832;
    let stderrOutputForInfo = "";
    
    try {
      const { stderr } = await execPromise(`ffmpeg -i "${inputPath}"`);
      stderrOutputForInfo = stderr;
    } catch (error) {
      stderrOutputForInfo = error.stderr || "";
    }
    
    const durMatch = stderrOutputForInfo.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/i);
    if (durMatch) {
      duration = parseInt(durMatch[1], 10) * 3600 + parseInt(durMatch[2], 10) * 60 + parseInt(durMatch[3], 10) + parseInt(durMatch[4], 10) / 100;
    }
    
    const resMatch = stderrOutputForInfo.match(/Video:.*?\s(\d{2,4})x(\d{2,4})/);
    if (resMatch) {
      width = parseInt(resMatch[1], 10) || 832;
      height = parseInt(resMatch[2], 10) || 832;
    }
    
    let fontFilePath = path.join(__dirname, "..", "fonts", "Tahoma.ttf");
    if (fontName === "Thonburi" || fontName === "Helvetica Neue") {
      fontFilePath = path.join(__dirname, "..", "fonts", "Thonburi.ttc");
    }
    
    const assColorToRgb = (assColor) => {
      const hex = assColor.replace("&H", "");
      const bbGgRr = hex.slice(-6);
      if (bbGgRr.length === 6) {
        const b = bbGgRr.slice(0, 2);
        const g = bbGgRr.slice(2, 4);
        const r = bbGgRr.slice(4, 6);
        return `#${r}${g}${b}`;
      }
      return "#ffffff";
    };
    
    const targetColor = assColorToRgb(fontColor);
    const titleColorRgb = assColorToRgb(titleFontColor);
    
    const scale = height / 832;
    const actualFontSize = Math.round(fontSize * scale);
    const borderW = Math.max(2, Math.round(3 * scale));
    const lineSpacing = Math.round(6 * scale);
    const bottomMargin = Math.round(75 * scale);
    
    const drawtextFilters = [];
    const titleOverlayInputs = []; // { path, x, y }

    // Shared layout with brand "เณรน้อย..ร้อยธรรม": upper-left, ~36×scale.
    const brandFontSize = Math.round(36 * scale);
    const brandLineSpacing = Math.round(4 * scale);
    const brandLineStep = brandFontSize + brandLineSpacing;
    const overlayX = "w*0.11";
    const overlayY0 = "h*0.11";
    const overlayXPx = Math.round(width * 0.11);
    const overlayY0Px = Math.round(height * 0.11);

    // Title: seconds 2–10 with 0.5s fade in/out. Brand: seconds 12–20.
    const TITLE_START = 2;
    const TITLE_END = 10;
    const TITLE_FADE = 0.5;
    const BRAND_START = 12;
    const BRAND_END = 20;

    if (includeTitle && titleLines.length > 0) {
      // Sharp/SVG OpenType shaping + one large yellow plaque (drawtext cannot stack Thai marks correctly).
      const titleFontSource = getTitleFontPath(fontFilePath);
      const titleFontSize = brandFontSize;
      const titlePadX = Math.max(14, Math.round(20 * scale));
      const titlePadY = Math.max(12, Math.round(16 * scale));
      const titleLineGap = Math.max(4, Math.round(6 * scale));
      const rightMargin = Math.round(width * 0.11);
      const maxBoxWidth = Math.max(120, width - overlayXPx - rightMargin);
      const maxCharsPerLine = Math.max(
        10,
        Math.floor((maxBoxWidth - titlePadX * 2) / Math.max(12, titleFontSize * 0.92))
      );
      const wrappedTitleLines = wrapTitleForHighlight(titleRaw, {
        maxLines: 2,
        maxCharsPerLine,
      });

      const rendered = await renderTitleHighlightBlockPng({
        lines: wrappedTitleLines,
        fontPath: titleFontSource,
        fontSize: titleFontSize,
        textColorRgb: titleColorRgb,
        paddingX: titlePadX,
        paddingY: titlePadY,
        lineGap: titleLineGap,
        maxWidth: maxBoxWidth,
      });
      const titlePngPath = path.join("/tmp", `title-${id}.png`);
      await fs.promises.writeFile(titlePngPath, rendered.data);
      textFilesToCleanup.push(titlePngPath);

      titleOverlayInputs.push({
        path: titlePngPath,
        x: overlayXPx,
        y: overlayY0Px,
      });
    }

    if (includeSubtitle && text) {
      const blocks = splitTextIntoSubtitleBlocks(text, 35);
      if (blocks.length === 0) {
        res.status(400).json({ error: "no subtitle text blocks found." });
        return;
      }

      const N = blocks.length;
      const chunkDuration = duration / N;

      for (let i = 0; i < N; i++) {
        const subTextPath = path.join("/tmp", `sub-text-${id}-${i}.txt`);
        await fs.promises.writeFile(subTextPath, blocks[i], "utf-8");
        textFilesToCleanup.push(subTextPath);
        
        const startSec = i * chunkDuration;
        const endSec = (i === N - 1) ? duration : (i + 1) * chunkDuration;
        
        drawtextFilters.push(
          `drawtext=fontfile='${fontFilePath}':textfile='${subTextPath}':x=(w-text_w)/2:y=h-text_h-${bottomMargin}:fontsize=${actualFontSize}:fontcolor='${targetColor}':borderw=${borderW}:bordercolor=black:line_spacing=${lineSpacing}:enable='between(t,${startSec.toFixed(2)},${endSec.toFixed(2)})'`
        );
      }
    }

    const brandFontSource = (includeBrandText || includeInstituteText)
      ? getBrandFontPath(fontFilePath)
      : null;
    let brandFontPath = brandFontSource;
    if (brandFontSource) {
      brandFontPath = path.join("/tmp", `brand-font-${id}${path.extname(brandFontSource) || ".ttf"}`);
      await fs.promises.copyFile(brandFontSource, brandFontPath);
      textFilesToCleanup.push(brandFontPath);
    }

    if (includeBrandText) {
      const brandPath = path.join("/tmp", `brand-${id}.txt`);
      await fs.promises.writeFile(brandPath, brandOverlayText, "utf-8");
      textFilesToCleanup.push(brandPath);

      // White brand line, no outline, upper-left (~11% from left, ~11% from top), seconds 12–20.
      drawtextFilters.push(
        `drawtext=fontfile='${brandFontPath}':textfile='${brandPath}':x=${overlayX}:y=${overlayY0}:fontsize=${brandFontSize}:fontcolor=white:borderw=0:line_spacing=${brandLineSpacing}:enable='between(t,${BRAND_START},${BRAND_END})'`
      );
    }

    if (includeInstituteText && instituteLines.length > 0) {
      const instituteWindow = computeInstituteWindow(duration);
      const instituteAlpha = buildFadeAlpha(instituteWindow.start, instituteWindow.end, instituteWindow.fade);
      const instituteEnable = `between(t,${instituteWindow.start.toFixed(2)},${instituteWindow.end.toFixed(2)})`;

      for (let lineIndex = 0; lineIndex < instituteLines.length; lineIndex++) {
        const institutePath = path.join("/tmp", `institute-${id}-${lineIndex}.txt`);
        await fs.promises.writeFile(institutePath, instituteLines[lineIndex], "utf-8");
        textFilesToCleanup.push(institutePath);

        const lineY = lineIndex === 0
          ? overlayY0
          : `${overlayY0}+${lineIndex * brandLineStep}`;
        drawtextFilters.push(
          `drawtext=fontfile='${brandFontPath}':textfile='${institutePath}':x=${overlayX}:y=${lineY}:fontsize=${brandFontSize}:fontcolor=white:borderw=0:alpha='${instituteAlpha}':enable='${instituteEnable}'`
        );
      }
    }

    if (titleOverlayInputs.length === 0 && drawtextFilters.length === 0) {
      res.status(400).json({ error: "ไม่มีข้อความที่จะใส่ลงวิดีโอ" });
      return;
    }

    // Static center zoom on background only, then burn text so overlays stay fixed on screen.
    const filterSegments = [];
    let currentLabel = "0:v";
    if (includeZoom && zoomPercent > 100) {
      const zoomTarget = zoomPercent / 100;
      const outW = Math.max(2, Math.floor(width / 2) * 2);
      const outH = Math.max(2, Math.floor(height / 2) * 2);
      // Scale up by fixed factor, then center-crop back to frame size (no gradual zoompan).
      const scaleW = Math.max(outW, Math.floor((outW * zoomTarget) / 2) * 2);
      const scaleH = Math.max(outH, Math.floor((outH * zoomTarget) / 2) * 2);
      filterSegments.push(
        `[${currentLabel}]scale=${scaleW}:${scaleH},crop=${outW}:${outH}[zoomed]`
      );
      currentLabel = "zoomed";
    }

    const ffmpegArgs = ["-y", "-i", inputPath];
    let nextInputIndex = 1;
    const titleFadeOutStart = Math.max(TITLE_START, TITLE_END - TITLE_FADE);

    for (let i = 0; i < titleOverlayInputs.length; i++) {
      const overlay = titleOverlayInputs[i];
      ffmpegArgs.push("-loop", "1", "-t", String(Math.max(duration, TITLE_END + 0.1)), "-i", overlay.path);
      const fadeLabel = `titlefade${i}`;
      const outLabel = `titleov${i}`;
      filterSegments.push(
        `[${nextInputIndex}:v]format=rgba,fade=t=in:st=${TITLE_START}:d=${TITLE_FADE}:alpha=1,fade=t=out:st=${titleFadeOutStart}:d=${TITLE_FADE}:alpha=1[${fadeLabel}]`
      );
      filterSegments.push(
        `[${currentLabel}][${fadeLabel}]overlay=x=${overlay.x}:y=${overlay.y}:enable='between(t,${TITLE_START},${TITLE_END})'[${outLabel}]`
      );
      currentLabel = outLabel;
      nextInputIndex += 1;
    }

    if (drawtextFilters.length > 0) {
      filterSegments.push(`[${currentLabel}]${drawtextFilters.join(",")}[vout]`);
      currentLabel = "vout";
    } else if (currentLabel !== "vout") {
      filterSegments.push(`[${currentLabel}]format=yuv420p[vout]`);
      currentLabel = "vout";
    }

    const hasAudio = /Audio:\s/i.test(stderrOutputForInfo);
    ffmpegArgs.push("-filter_complex", filterSegments.join(";"));
    ffmpegArgs.push("-map", "[vout]");
    if (hasAudio) {
      ffmpegArgs.push("-map", "0:a", "-c:a", "copy");
    } else {
      ffmpegArgs.push("-an");
    }
    ffmpegArgs.push("-movflags", "+faststart", outputPath);
    
    progressMap.set(progressId, { progress: 0, status: "processing" });
    
    await new Promise((resolve, reject) => {
      const ffmpeg = spawn("ffmpeg", ffmpegArgs);
      let stderrOutput = "";
      
      ffmpeg.stderr.on("data", (data) => {
        const str = data.toString();
        stderrOutput += str;
        const match = str.match(/time=\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/i);
        if (match) {
          const hours = parseInt(match[1], 10);
          const minutes = parseInt(match[2], 10);
          const seconds = parseInt(match[3], 10);
          const centiseconds = parseInt(match[4], 10);
          const currentSec = hours * 3600 + minutes * 60 + seconds + centiseconds / 100;
          const pct = Math.min(99, Math.round((currentSec / duration) * 100));
          progressMap.set(progressId, { progress: pct, status: "processing" });
        }
      });
      
      ffmpeg.on("close", (code) => {
        if (code === 0) {
          progressMap.set(progressId, { progress: 100, status: "success" });
          resolve();
        } else {
          progressMap.set(progressId, { progress: 0, status: "error", error: stderrOutput });
          reject(new Error(`FFmpeg exited with code ${code}. Error: ${stderrOutput.slice(-300)}`));
        }
      });
      
      ffmpeg.on("error", (err) => {
        progressMap.set(progressId, { progress: 0, status: "error", error: err.message });
        reject(err);
      });
    });
    
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent("subtitled-" + (videoFile.originalname || "video.mp4"))}`);
    
    const cleanAllTempFiles = async () => {
      try {
        if (fs.existsSync(inputPath)) await fs.promises.unlink(inputPath);
        if (fs.existsSync(outputPath)) await fs.promises.unlink(outputPath);
        for (const file of textFilesToCleanup) {
          if (fs.existsSync(file)) await fs.promises.unlink(file);
        }
      } catch (err) {
        console.error("Cleanup error:", err);
      }
    };
    
    const stream = fs.createReadStream(outputPath);
    stream.on("end", () => {
      cleanAllTempFiles();
    });
    stream.on("error", (err) => {
      next(err);
      cleanAllTempFiles();
    });
    stream.pipe(res);
    
  } catch (error) {
    try {
      if (fs.existsSync(inputPath)) await fs.promises.unlink(inputPath);
      if (fs.existsSync(outputPath)) await fs.promises.unlink(outputPath);
      for (const file of textFilesToCleanup) {
        if (fs.existsSync(file)) await fs.promises.unlink(file);
      }
    } catch (err) {
      console.error(err);
    }
    next(error);
  }
});

app.post("/api/transcribe", upload.single("file"), async (req, res, next) => {
  const file = req.file;
  const apiKey = req.body.apiKey || config.elevenlabsApiKey;
  
  if (!file) {
    res.status(400).json({ error: "file is required." });
    return;
  }
  if (!apiKey) {
    res.status(400).json({ error: "ElevenLabs API Key is required. Please enter it in Step 1 or configure it in server env." });
    return;
  }
  
  const id = Date.now();
  const inputPath = path.join("/tmp", `transcribe-input-${id}.mp4`);
  const audioPath = path.join("/tmp", `transcribe-audio-${id}.mp3`);
  
  try {
    // Write the uploaded video buffer to a temporary file
    await fs.promises.writeFile(inputPath, file.buffer);
    
    // Extract a lightweight audio file (mono, 16kHz, 64kbps MP3) using FFmpeg
    try {
      await execPromise(`ffmpeg -y -i "${inputPath}" -vn -acodec libmp3lame -ar 16000 -ac 1 -ab 64k "${audioPath}"`);
    } catch (ffmpegErr) {
      throw new Error(`Failed to extract audio from video: ${ffmpegErr.message}`);
    }
    
    // Read the compact audio file buffer
    const audioBuffer = await fs.promises.readFile(audioPath);
    
    const form = new FormData();
    form.set("file", new Blob([audioBuffer], { type: "audio/mp3" }), "audio.mp3");
    form.set("model_id", "scribe_v1");
    form.set("language_code", "th");
    
    const response = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: {
        "xi-api-key": apiKey
      },
      body: form
    });
    
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs STT failed: ${errText}`);
    }
    
    const data = await response.json();
    res.json({ text: data.text || "" });
  } catch (error) {
    next(error);
  } finally {
    // Clean up temporary files
    try {
      if (fs.existsSync(inputPath)) await fs.promises.unlink(inputPath);
      if (fs.existsSync(audioPath)) await fs.promises.unlink(audioPath);
    } catch (cleanupErr) {
      console.error("Cleanup error in transcribe:", cleanupErr);
    }
  }
});

const INTRO_DURATION_SEC = 3;

async function probeVideoMeta(videoPath) {
  let stderrOutput = "";
  try {
    const { stderr } = await execPromise(`ffmpeg -i "${videoPath}"`);
    stderrOutput = stderr;
  } catch (error) {
    stderrOutput = error.stderr || "";
  }

  let width = 1080;
  let height = 1920;
  let fps = 25;
  let duration = 0;

  const resMatch = stderrOutput.match(/Video:.*?\s(\d{2,4})x(\d{2,4})/);
  if (resMatch) {
    width = parseInt(resMatch[1], 10) || width;
    height = parseInt(resMatch[2], 10) || height;
  }

  const fpsFractionMatch = stderrOutput.match(/,\s*(\d+)\/(\d+)\s*fps/i);
  if (fpsFractionMatch) {
    const num = parseInt(fpsFractionMatch[1], 10);
    const den = parseInt(fpsFractionMatch[2], 10);
    if (num > 0 && den > 0) fps = num / den;
  } else {
    const fpsMatch = stderrOutput.match(/,\s*(\d+(?:\.\d+)?)\s*fps/i)
      || stderrOutput.match(/(\d+(?:\.\d+)?)\s*fps/i);
    if (fpsMatch) {
      fps = parseFloat(fpsMatch[1]) || fps;
    } else {
      const tbrMatch = stderrOutput.match(/,\s*(\d+(?:\.\d+)?)\s*tbr/i);
      if (tbrMatch) fps = parseFloat(tbrMatch[1]) || fps;
    }
  }

  const durMatch = stderrOutput.match(/Duration:\s*(\d{2}):(\d{2}):(\d{2})\.(\d{2})/i);
  if (durMatch) {
    duration = parseInt(durMatch[1], 10) * 3600
      + parseInt(durMatch[2], 10) * 60
      + parseInt(durMatch[3], 10)
      + parseInt(durMatch[4], 10) / 100;
  }

  return { width, height, fps: Math.max(1, Math.round(fps * 100) / 100), duration };
}

async function videoHasAudioStream(videoPath) {
  let stderrOutput = "";
  try {
    const { stderr } = await execPromise(`ffmpeg -i "${videoPath}"`);
    stderrOutput = stderr;
  } catch (error) {
    stderrOutput = error.stderr || "";
  }
  return /Audio:\s/.test(stderrOutput);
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
      else reject(new Error(`FFmpeg exited with code ${code}. Error: ${stderrOutput.slice(-400)}`));
    });
    ffmpeg.on("error", reject);
  });
}

function buildPrependIntroFfmpegArgs(imagePath, videoPath, outputPath, { width, height, fps, hasAudio }) {
  const fpsStr = String(fps);
  const gop = String(Math.max(1, Math.round(fps * 2)));
  const scalePad = `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;
  const normalizeVideo = `${scalePad},fps=${fpsStr},format=yuv420p,setpts=PTS-STARTPTS`;
  const introVideo = `[0:v]${normalizeVideo}[v0]`;
  const mainVideo = `[1:v]${normalizeVideo}[v1]`;
  const videoConcat = `[v0][v1]concat=n=2:v=1:a=0[outv]`;

  const args = [
    "-y",
    "-loop", "1",
    "-t", String(INTRO_DURATION_SEC),
    "-framerate", fpsStr,
    "-i", imagePath,
    "-i", videoPath,
  ];

  if (hasAudio) {
    args.push(
      "-f", "lavfi",
      "-t", String(INTRO_DURATION_SEC),
      "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
      "-filter_complex", [
        introVideo,
        mainVideo,
        videoConcat,
        "[2:a]asetpts=PTS-STARTPTS[a0]",
        "[1:a]aresample=48000,aformat=channel_layouts=stereo:sample_rates=48000,asetpts=PTS-STARTPTS[a1]",
        "[a0][a1]concat=n=2:v=0:a=1[outa]",
      ].join(";"),
      "-map", "[outv]",
      "-map", "[outa]",
    );
  } else {
    args.push(
      "-filter_complex", [introVideo, mainVideo, videoConcat].join(";"),
      "-map", "[outv]",
    );
  }

  args.push(
    "-c:v", "libx264",
    "-preset", "fast",
    "-crf", "23",
    "-pix_fmt", "yuv420p",
    "-r", fpsStr,
    "-vsync", "cfr",
    "-g", gop,
  );
  if (hasAudio) {
    args.push("-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2");
  }
  args.push("-movflags", "+faststart", outputPath);
  return args;
}

app.post("/api/prepend-intro", upload.fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 },
]), async (req, res, next) => {
  const imageFile = req.files?.image?.[0];
  const videoFile = req.files?.video?.[0];
  const id = Date.now();
  const imagePath = path.join("/tmp", `intro-image-${id}${path.extname(imageFile?.originalname || ".png")}`);
  const videoPath = path.join("/tmp", `intro-video-${id}.mp4`);
  const outputPath = path.join("/tmp", `intro-output-${id}.mp4`);
  const tempFiles = [imagePath, videoPath, outputPath];

  if (!imageFile) {
    res.status(400).json({ error: "intro image is required." });
    return;
  }
  if (!videoFile) {
    res.status(400).json({ error: "video file is required." });
    return;
  }

  try {
    await fs.promises.writeFile(imagePath, imageFile.buffer);
    await fs.promises.writeFile(videoPath, videoFile.buffer);

    const { width, height, fps } = await probeVideoMeta(videoPath);
    const hasAudio = await videoHasAudioStream(videoPath);
    await runFfmpeg(buildPrependIntroFfmpegArgs(imagePath, videoPath, outputPath, {
      width,
      height,
      fps,
      hasAudio,
    }));

    const baseName = (videoFile.originalname || "video.mp4").replace(/\.mp4$/i, "");
    const outputName = `intro-${baseName}.mp4`;
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(outputName)}`);

    const cleanTempFiles = async () => {
      for (const file of tempFiles) {
        try {
          if (fs.existsSync(file)) await fs.promises.unlink(file);
        } catch (err) {
          console.error("Cleanup error:", err);
        }
      }
    };

    const stream = fs.createReadStream(outputPath);
    stream.on("end", cleanTempFiles);
    stream.on("error", (err) => {
      cleanTempFiles();
      next(err);
    });
    stream.pipe(res);
  } catch (error) {
    for (const file of tempFiles) {
      try {
        if (fs.existsSync(file)) await fs.promises.unlink(file);
      } catch (err) {
        console.error(err);
      }
    }
    next(error);
  }
});

app.use(express.static(publicPath));
app.get("*", (_req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: error.message });
});

app.listen(config.port, () => {
  console.log(`RunningHub tracker API listening on ${config.port}`);
});
