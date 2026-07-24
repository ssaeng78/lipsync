import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const historyDir = path.resolve(__dirname, "..", "outputs", "script-history");
const indexPath = path.join(historyDir, "index.json");

function nowIso() {
  return new Date().toISOString();
}

function withoutUndefined(value) {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));
}

function makeHistoryId() {
  return `script-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function ensureDir() {
  await fs.mkdir(historyDir, { recursive: true });
}

async function readIndex() {
  await ensureDir();
  try {
    const raw = await fs.readFile(indexPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeIndex(ids) {
  await ensureDir();
  const unique = [...new Set(ids.filter(Boolean))];
  await fs.writeFile(indexPath, JSON.stringify(unique, null, 2));
}

function entryPath(id) {
  return path.join(historyDir, `${id}.json`);
}

async function readEntry(id) {
  try {
    const raw = await fs.readFile(entryPath(id), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeEntry(entry) {
  await ensureDir();
  const existing = (await readEntry(entry.id)) || {};
  const merged = withoutUndefined({
    ...existing,
    ...entry,
    updatedAt: entry.updatedAt || nowIso(),
    createdAt: existing.createdAt || entry.createdAt || nowIso(),
  });
  await fs.writeFile(entryPath(entry.id), JSON.stringify(merged, null, 2));
  const index = await readIndex();
  if (!index.includes(entry.id)) {
    index.unshift(entry.id);
    await writeIndex(index);
  }
  return merged;
}

export async function createScriptHistory({
  sourceText,
  titles,
  scripts,
  model,
  selectedTitleIndex = null,
  selectedScriptIndex = null,
} = {}) {
  const id = makeHistoryId();
  return writeEntry({
    id,
    sourceText: String(sourceText || "").trim(),
    titles: Array.isArray(titles) ? titles : [],
    scripts: Array.isArray(scripts) ? scripts : [],
    model: model || "",
    selectedTitleIndex,
    selectedScriptIndex,
    createdAt: nowIso(),
  });
}

export async function updateScriptHistory(id, patch = {}) {
  const existing = await readEntry(id);
  if (!existing) return null;
  return writeEntry({
    ...existing,
    ...patch,
    id,
  });
}

export async function getScriptHistory(id) {
  return readEntry(id);
}

export async function deleteScriptHistory(id) {
  try {
    await fs.unlink(entryPath(id));
  } catch {
    // ignore missing
  }
  const index = await readIndex();
  await writeIndex(index.filter((entryId) => entryId !== id));
}

export async function listScriptHistory(limit = 50) {
  const index = await readIndex();
  const entries = [];
  for (const id of index) {
    const entry = await readEntry(id);
    if (!entry) continue;
    entries.push(entry);
    if (entries.length >= limit) break;
  }
  return entries.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}
