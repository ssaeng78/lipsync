import { config } from "./config.js";

function runninghubHeaders(apiKey = config.runninghubApiKey) {
  if (!apiKey) {
    throw new Error("RUNNINGHUB_API_KEY is not configured.");
  }
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
}

function parseRunningHubPayload(value) {
  if (value && typeof value === "object" && !Array.isArray(value)) return value;
  const text = String(value || "").trim();
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

/** Map RunningHub API payloads / raw error strings to a clear Thai message. */
export function formatRunningHubError(payloadOrMessage, { action = "ส่งงาน" } = {}) {
  const payload = parseRunningHubPayload(payloadOrMessage);
  const rawText = typeof payloadOrMessage === "string"
    ? payloadOrMessage
    : String(payloadOrMessage?.message || payloadOrMessage?.msg || "");
  const code = payload?.code;
  const msg = String(payload?.msg || payload?.message || payload?.errorMessages || "").trim();
  const lower = `${msg} ${rawText}`.toLowerCase();

  if (
    code === 812
    || /insufficient\s+(corporate\s+)?funds|please top up|not enough (credit|balance|fund)/i.test(lower)
  ) {
    return "เครดิต RunningHub ไม่พอ — กรุณาเติมเงินที่บัญชีบริษัท แล้วกดโหลดกลับและส่งใหม่";
  }
  if (code === 421 || /api.?key|unauthorized|forbidden|invalid key/i.test(lower)) {
    return "API key ของ RunningHub ไม่ถูกต้องหรือหมดสิทธิ์ — ตรวจสอบคีย์แล้วลองใหม่";
  }
  if (/quota|rate limit|too many/i.test(lower)) {
    return "RunningHub จำกัดอัตราการเรียกชั่วคราว — รอสักครู่แล้วส่งใหม่";
  }
  if (msg) {
    return `RunningHub ${action}ไม่สำเร็จ: ${msg}${code != null && code !== 0 ? ` (รหัส ${code})` : ""}`;
  }
  if (code != null && code !== 0) {
    return `RunningHub ${action}ไม่สำเร็จ (รหัส ${code})`;
  }
  if (/runninghub (error|upload failed)/i.test(rawText)) {
    return `RunningHub ${action}ไม่สำเร็จ`;
  }
  return rawText || `RunningHub ${action}ไม่สำเร็จ`;
}

async function postRunningHub(path, body, options = {}) {
  const apiKey = options.apiKey || config.runninghubApiKey;
  const baseUrl = options.baseUrl || config.runninghubBaseUrl;
  const response = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: runninghubHeaders(apiKey),
    body: JSON.stringify({
      apiKey,
      ...body,
    }),
  });

  const payload = await response.json();
  if (!response.ok || payload.code !== 0) {
    throw new Error(formatRunningHubError(payload, { action: options.action || "ส่งงาน" }));
  }
  return payload.data;
}

export async function getRunningHubStatus(taskId, options = {}) {
  const data = await postRunningHub("/task/openapi/status", { taskId }, options);
  if (data && typeof data === "object") {
    return data.taskStatus || data.status || data.task_status || data;
  }
  return data;
}

export async function getRunningHubOutputs(taskId, options = {}) {
  return postRunningHub("/task/openapi/outputs", { taskId }, options);
}

export function findMp4Output(outputs) {
  return outputs?.find((output) => {
    const type = String(output.fileType || output.outputType || "").toLowerCase();
    const url = String(output.fileUrl || output.url || "");
    return type === "mp4" || /\.mp4(?:$|\?)/i.test(url);
  });
}

function guessFileType(mimeType, filename = "") {
  const value = `${mimeType} ${filename}`.toLowerCase();
  if (/image|\.png|\.jpe?g|\.webp/.test(value)) return "image";
  if (/audio|\.mp3|\.wav|\.m4a|\.aac|\.flac/.test(value)) return "audio";
  if (/video|\.mp4|\.mov|\.webm/.test(value)) return "video";
  return "input";
}

export async function uploadRunningHubFile({ buffer, filename, mimeType, apiKey, baseUrl = config.runninghubBaseUrl }) {
  if (!apiKey) throw new Error("RunningHub API key is required.");
  const form = new FormData();
  form.set("apiKey", apiKey);
  form.set("fileType", guessFileType(mimeType, filename));
  form.set("file", new Blob([buffer], { type: mimeType || "application/octet-stream" }), filename);

  const response = await fetch(`${baseUrl}/task/openapi/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  const payload = await response.json();
  if (!response.ok || payload.code !== 0) {
    throw new Error(formatRunningHubError(payload, { action: "อัปโหลดไฟล์" }));
  }
  return payload.data.fileName;
}

/** Default longest edge for RunningHub node 312. 1080 ≈ 608×1080 for 9:16. */
export const DEFAULT_LONGEST_SIDE = 1080;

export function normalizeLongestSide(value, fallback = DEFAULT_LONGEST_SIDE) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 256 || n > 2048) return fallback;
  return Math.round(n);
}

/** Default positive_prompt when the user leaves the optional field empty. */
export const DEFAULT_LIPSYNC_PROMPT =
  "The subject calmly speaks to the camera, natural lip sync, soft blinking, subtle head movement, stable posture.";

export async function startRunningHubLipSync({
  apiKey,
  appId,
  imageName,
  audioName,
  frames,
  prompt,
  longestSide,
  baseUrl = config.runninghubBaseUrl,
}) {
  const side = normalizeLongestSide(longestSide);
  const promptNodeId = String(config.runninghubPromptNodeId || "305").trim() || "305";
  const promptText = String(prompt || "").trim() || DEFAULT_LIPSYNC_PROMPT;
  const payload = await postRunningHub("/task/openapi/ai-app/run", {
    webappId: appId || config.runninghubWebappId,
    instanceType: "plus",
    nodeInfoList: [
      { nodeId: "284", fieldName: "image", fieldValue: imageName, description: "Reference image" },
      { nodeId: "125", fieldName: "audio", fieldValue: audioName, description: "Audio" },
      { nodeId: "308", fieldName: "value", fieldValue: String(frames || 1992), description: "Total frames" },
      {
        nodeId: promptNodeId,
        fieldName: "positive_prompt",
        fieldValue: promptText,
        description: "Prompt scheduling",
      },
      { nodeId: "312", fieldName: "value", fieldValue: String(side), description: "Longest side" },
    ],
  }, { apiKey, baseUrl });
  return payload;
}
