#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import { basename, extname } from "node:path";

const WEBAPP_ID = "1958603650090299393";
const BASE_URL = process.env.RUNNINGHUB_BASE_URL || "https://www.runninghub.ai";
const DEFAULT_INSTANCE_TYPE = "plus";

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Set it before running this script.`);
  }
  return value;
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

async function requestJson(path, { method = "POST", body, headers = {} } = {}) {
  const apiKey = requireEnv("RUNNINGHUB_API_KEY");
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(`RunningHub returned non-JSON response (${response.status}): ${text}`);
  }

  if (!response.ok || payload.code !== 0) {
    throw new Error(`RunningHub error (${response.status}): ${JSON.stringify(payload, null, 2)}`);
  }
  return payload.data;
}

async function getAppInfo() {
  const apiKey = requireEnv("RUNNINGHUB_API_KEY");
  const params = new URLSearchParams({ apiKey, webappId: WEBAPP_ID });
  return requestJson(`/api/webapp/apiCallDemo?${params.toString()}`, { method: "GET" });
}

function guessFileType(filePath) {
  const ext = extname(filePath).toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp"].includes(ext)) return "image";
  if ([".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg"].includes(ext)) return "audio";
  if ([".mp4", ".mov", ".webm", ".avi"].includes(ext)) return "video";
  return "input";
}

async function uploadFile(filePath) {
  const apiKey = requireEnv("RUNNINGHUB_API_KEY");
  const bytes = await readFile(filePath);
  const form = new FormData();
  form.set("apiKey", apiKey);
  form.set("fileType", guessFileType(filePath));
  form.set("file", new Blob([bytes]), basename(filePath));

  const response = await fetch(`${BASE_URL}/task/openapi/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  const payload = await response.json();
  if (!response.ok || payload.code !== 0) {
    throw new Error(`Upload failed: ${JSON.stringify(payload, null, 2)}`);
  }
  return payload.data.fileName;
}

async function runApp(args) {
  const apiKey = requireEnv("RUNNINGHUB_API_KEY");
  const image = args.image ? await uploadFile(args.image) : args.imageName;
  const audio = args.audio ? await uploadFile(args.audio) : args.audioName;

  if (!image || !audio) {
    throw new Error("Provide --image and --audio local files, or --imageName and --audioName uploaded RunningHub filenames.");
  }

  const nodeInfoList = [
    {
      nodeId: "284",
      fieldName: "image",
      fieldValue: image,
      description: "Reference image",
    },
    {
      nodeId: "125",
      fieldName: "audio",
      fieldValue: audio,
      description: "Audio",
    },
    {
      nodeId: "308",
      fieldName: "value",
      fieldValue: String(args.frames || "3425"),
      description: "Total frames",
    },
    {
      nodeId: "305",
      fieldName: "positive_prompt",
      fieldValue:
        args.prompt ||
        'She sings while waving to the audience. | She sings while making a heart gesture. | She sings while dancing.',
      description: "Prompt scheduling",
    },
    {
      nodeId: "312",
      fieldName: "value",
      fieldValue: String(args.longestSide || "1080"),
      description: "Longest side",
    },
  ];

  return requestJson("/task/openapi/ai-app/run", {
    body: {
      webappId: WEBAPP_ID,
      apiKey,
      instanceType: args.instanceType || DEFAULT_INSTANCE_TYPE,
      nodeInfoList,
    },
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.info) {
    const info = await getAppInfo();
    console.log(JSON.stringify({
      webappName: info.webappName,
      tags: info.tags,
      nodeInfoList: info.nodeInfoList,
      covers: info.covers,
    }, null, 2));
    return;
  }

  const result = await runApp(args);
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
