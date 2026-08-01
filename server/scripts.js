import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { config } from "./config.js";
import { SCRIPT_ADJUST_SYSTEM_PROMPT, SCRIPT_SYSTEM_PROMPT } from "./scriptPrompt.js";

const execFileAsync = promisify(execFile);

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

function extractJsonObject(text) {
  const raw = String(text || "").trim();
  if (!raw) throw new Error("OpenAI returned an empty response.");

  try {
    return JSON.parse(raw);
  } catch {
    // strip markdown fences if present
  }

  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return JSON.parse(fenced[1].trim());
  }

  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return JSON.parse(raw.slice(start, end + 1));
  }

  throw new Error("OpenAI response was not valid JSON.");
}

function normalizeScriptResult(payload) {
  const titles = Array.isArray(payload?.titles)
    ? payload.titles.map((t) => String(t || "").trim()).filter(Boolean).slice(0, 4)
    : [];
  const scripts = Array.isArray(payload?.scripts)
    ? payload.scripts.map((item, index) => {
      if (typeof item === "string") {
        return { style: `แบบที่ ${index + 1}`, body: item.trim() };
      }
      return {
        style: String(item?.style || `แบบที่ ${index + 1}`).trim(),
        body: String(item?.body || item?.text || item?.script || "").trim(),
      };
    }).filter((s) => s.body).slice(0, 4)
    : [];

  if (titles.length < 4 || scripts.length < 4) {
    throw new Error("OpenAI did not return 4 titles and 4 scripts.");
  }

  return { titles, scripts };
}

export async function generateDharmaScripts({ text, apiKey } = {}) {
  const sourceText = String(text || "").trim();
  if (!sourceText) {
    const error = new Error("text is required.");
    error.status = 400;
    throw error;
  }

  const key = String(apiKey || "").trim() || await resolveOpenAIKey();
  if (!key) {
    const error = new Error(
      "OPENAI_API_KEY ไม่พบ — ใส่ในไฟล์ .env หรือ macOS Keychain (service OPENAI_API_KEY)"
    );
    error.status = 400;
    throw error;
  }

  const model = config.openaiScriptModel;
  const userContent = `ข้อความธรรมะต้นทาง:\n${sourceText}\n\nเขียนสคริปต์ 4 แบบ + หัวข้อเรื่อง 4 อัน ตามโครงสร้างที่กำหนด ตอบเป็น JSON เท่านั้น`;

  const body = {
    model,
    // gpt-5.6-terra only accepts default temperature (1)
    temperature: 1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SCRIPT_SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
  };

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { error: { message: raw } };
  }

  if (!response.ok) {
    const message = data?.error?.message || raw || `OpenAI HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status >= 400 && response.status < 600 ? response.status : 502;
    throw error;
  }

  const content = data?.choices?.[0]?.message?.content;
  const parsed = extractJsonObject(content);
  const result = normalizeScriptResult(parsed);

  return {
    ...result,
    model,
    usage: data?.usage || null,
  };
}

function normalizeAdjustedScript(payload, fallbackStyle = "") {
  let style = String(fallbackStyle || "").trim();
  let body = "";

  if (typeof payload === "string") {
    body = payload.trim();
  } else if (payload && typeof payload === "object") {
    style = String(payload.style || fallbackStyle || "").trim();
    body = String(payload.body || payload.text || payload.script || "").trim();
    if (!body && payload.scripts) {
      const first = Array.isArray(payload.scripts) ? payload.scripts[0] : null;
      if (typeof first === "string") {
        body = first.trim();
      } else if (first && typeof first === "object") {
        style = String(first.style || style || "").trim();
        body = String(first.body || first.text || first.script || "").trim();
      }
    }
  }

  if (!body) {
    throw new Error("OpenAI did not return an adjusted script body.");
  }

  return {
    style: style || "แบบที่ปรับแล้ว",
    body,
  };
}

export async function adjustDharmaScript({
  text,
  script,
  direction,
  style,
  apiKey,
} = {}) {
  const sourceText = String(text || "").trim();
  const currentScript = String(script || "").trim();
  const dir = String(direction || "").trim().toLowerCase();
  const styleLabel = String(style || "").trim();

  if (!currentScript) {
    const error = new Error("script is required.");
    error.status = 400;
    throw error;
  }
  if (dir !== "longer" && dir !== "shorter") {
    const error = new Error('direction must be "longer" or "shorter".');
    error.status = 400;
    throw error;
  }

  const key = String(apiKey || "").trim() || await resolveOpenAIKey();
  if (!key) {
    const error = new Error(
      "OPENAI_API_KEY ไม่พบ — ใส่ในไฟล์ .env หรือ macOS Keychain (service OPENAI_API_KEY)"
    );
    error.status = 400;
    throw error;
  }

  const model = config.openaiScriptModel;
  const lengthHint = dir === "longer"
    ? "ทำให้ยาวขึ้นประมาณ 10–20 คำไทย"
    : "ทำให้สั้นลงประมาณ 10–20 คำไทย";

  const userContent = [
    sourceText ? `ข้อความธรรมะต้นทาง:\n${sourceText}` : "ข้อความธรรมะต้นทาง: (ไม่ระบุ — ยึดจากสคริปต์ปัจจุบัน)",
    styleLabel ? `สไตล์เดิม: ${styleLabel}` : "",
    `ทิศทาง: ${dir} (${lengthHint})`,
    `สคริปต์ปัจจุบันที่ต้องปรับ:\n${currentScript}`,
    "เขียนสคริปต์ใหม่เพียงบทเดียวตามโครงสร้างที่กำหนด ตอบเป็น JSON เท่านั้น",
  ].filter(Boolean).join("\n\n");

  const body = {
    model,
    // gpt-5.6-terra only accepts default temperature (1)
    temperature: 1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SCRIPT_ADJUST_SYSTEM_PROMPT },
      { role: "user", content: userContent },
    ],
  };

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { error: { message: raw } };
  }

  if (!response.ok) {
    const message = data?.error?.message || raw || `OpenAI HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status >= 400 && response.status < 600 ? response.status : 502;
    throw error;
  }

  const content = data?.choices?.[0]?.message?.content;
  const parsed = extractJsonObject(content);
  const result = normalizeAdjustedScript(parsed, styleLabel);

  return {
    ...result,
    direction: dir,
    model,
    usage: data?.usage || null,
  };
}
