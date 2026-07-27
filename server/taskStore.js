import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Firestore, FieldValue } from "@google-cloud/firestore";
import { config } from "./config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputsRoot = path.resolve(__dirname, "..", "outputs");
const localDir = path.join(outputsRoot, "local-tasks");
const legacyTasksDir = path.join(outputsRoot, "tasks");
const localIndexPath = path.join(localDir, "index.json");

let firestoreMode = null; // null = unknown, true = usable, false = local only
let db = null;
let legacyImported = false;

function withoutUndefined(value) {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined));
}

function nowIso() {
  return new Date().toISOString();
}

function mapLegacyStatus(taskStatus) {
  const status = String(taskStatus || "").toUpperCase();
  if (status === "SUCCESS" || status === "COMPLETED" || status === "FINISHED" || status === "DONE") {
    return "downloaded";
  }
  if (status === "FAILED") return "failed";
  if (status === "RUNNING" || status === "QUEUED" || status === "PENDING" || status === "PROCESSING") {
    return "running";
  }
  return "pending";
}

async function ensureLocalDir() {
  await fs.mkdir(localDir, { recursive: true });
}

async function importLegacyTasks() {
  if (legacyImported) return;
  legacyImported = true;
  let files = [];
  try {
    files = await fs.readdir(legacyTasksDir);
  } catch {
    return;
  }

  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    try {
      const raw = await fs.readFile(path.join(legacyTasksDir, file), "utf8");
      const legacy = JSON.parse(raw);
      const taskId = String(legacy.taskId || path.basename(file, ".json")).trim();
      if (!taskId) continue;
      if (await readLocalTask(taskId)) continue;

      const status = mapLegacyStatus(legacy.taskStatus || legacy.status);
      const mp4Path = legacy.mp4Path || "";
      const mp4Url = legacy.mp4Url || legacy.outputs?.[0]?.fileUrl || "";
      const title = legacy.title || legacy.message || taskId;
      await writeLocalTask({
        taskId,
        title,
        fileName: mp4Path ? path.basename(mp4Path) : "auto-date-title.mp4",
        finalName: mp4Path ? path.basename(mp4Path) : undefined,
        status,
        message: title,
        runningHubStatus: legacy.taskStatus || legacy.status || "",
        localMp4Path: mp4Path || undefined,
        finalUrl: mp4Url || undefined,
        source: "legacy-outputs-tasks",
        updatedAt: legacy.updatedAt || nowIso(),
        createdAt: legacy.createdAt || nowIso(),
      });
    } catch (error) {
      console.warn(`Could not import legacy task ${file}: ${error.message}`);
    }
  }
}

async function readLocalIndex() {
  await ensureLocalDir();
  try {
    const raw = await fs.readFile(localIndexPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalIndex(taskIds) {
  await ensureLocalDir();
  const unique = [...new Set(taskIds.filter(Boolean))];
  await fs.writeFile(localIndexPath, JSON.stringify(unique, null, 2));
}

function localTaskPath(taskId) {
  return path.join(localDir, `${taskId}.json`);
}

async function readLocalTask(taskId) {
  try {
    const raw = await fs.readFile(localTaskPath(taskId), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeLocalTask(task) {
  await ensureLocalDir();
  const existing = (await readLocalTask(task.taskId)) || {};
  const merged = withoutUndefined({
    ...existing,
    ...task,
    id: task.taskId,
    updatedAt: task.updatedAt || nowIso(),
    createdAt: existing.createdAt || task.createdAt || nowIso(),
  });
  await fs.writeFile(localTaskPath(task.taskId), JSON.stringify(merged, null, 2));
  const index = await readLocalIndex();
  if (!index.includes(task.taskId)) {
    index.unshift(task.taskId);
    await writeLocalIndex(index);
  }
  return merged;
}

async function deleteLocalTask(taskId) {
  try {
    await fs.unlink(localTaskPath(taskId));
  } catch {
    // ignore missing file
  }
  const index = await readLocalIndex();
  await writeLocalIndex(index.filter((id) => id !== taskId));
}

async function listLocalTasks(limit = 100) {
  await importLegacyTasks();
  const index = await readLocalIndex();
  const tasks = [];
  for (const taskId of index) {
    const task = await readLocalTask(taskId);
    if (!task) continue;
    const clone = { ...task };
    delete clone.runninghubApiKey;
    const hasLocalMp4 = clone.localMp4Path && fsSync.existsSync(clone.localMp4Path);
    if (hasLocalMp4) {
      clone.status = "downloaded";
      clone.downloadUrl = `/api/download/${encodeURIComponent(task.taskId)}`;
    } else if (clone.storageObject) {
      clone.downloadUrl = `/api/download/${encodeURIComponent(task.taskId)}`;
    }
    if (clone.localAudioPath) {
      clone.audioUrl = `/api/tasks/${encodeURIComponent(task.taskId)}/audio`;
      clone.hasAudio = true;
    } else {
      clone.hasAudio = false;
    }
    clone.hasScript = Boolean(String(clone.script || "").trim());
    tasks.push(clone);
    if (tasks.length >= limit) break;
  }
  return tasks.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
}

async function canUseFirestore() {
  if (firestoreMode !== null) return firestoreMode;
  try {
    db = new Firestore({ projectId: config.projectId || undefined });
    // Lightweight probe; may still fail later without ADC, so also try a tiny read.
    await db.collection(config.firestoreCollection).limit(1).get();
    firestoreMode = true;
  } catch (error) {
    console.warn(`Firestore unavailable, using local task store: ${error.message}`);
    firestoreMode = false;
    db = null;
  }
  return firestoreMode;
}

function collection() {
  return db.collection(config.firestoreCollection);
}

export async function upsertTask(task) {
  const local = await writeLocalTask(task);
  if (!(await canUseFirestore())) return local;

  try {
    const now = FieldValue.serverTimestamp();
    const ref = collection().doc(task.taskId);
    const existing = await ref.get();
    await ref.set({
      ...withoutUndefined(task),
      updatedAt: now,
      ...(existing.exists ? {} : { createdAt: now }),
    }, { merge: true });
  } catch (error) {
    console.warn(`Firestore upsert failed, kept local copy: ${error.message}`);
    firestoreMode = false;
  }
  return local;
}

export async function getTask(taskId) {
  await importLegacyTasks();
  const local = await readLocalTask(taskId);
  if (!(await canUseFirestore())) return local;

  try {
    const doc = await collection().doc(taskId).get();
    if (!doc.exists) return local;
    return { id: doc.id, ...doc.data(), ...(local || {}) };
  } catch (error) {
    console.warn(`Firestore get failed, using local copy: ${error.message}`);
    firestoreMode = false;
    return local;
  }
}

export async function deleteTask(taskId) {
  await deleteLocalTask(taskId);
  if (!(await canUseFirestore())) return;

  try {
    await collection().doc(taskId).delete();
  } catch (error) {
    console.warn(`Firestore delete failed, removed local copy: ${error.message}`);
    firestoreMode = false;
  }
}

export async function listTasks(limit = 100) {
  const localTasks = await listLocalTasks(limit);
  if (!(await canUseFirestore())) return localTasks;

  try {
    const snapshot = await collection()
      .orderBy("updatedAt", "desc")
      .limit(limit)
      .get();

    const byId = new Map(localTasks.map((task) => [task.taskId || task.id, task]));
    for (const doc of snapshot.docs) {
      const data = doc.data();
      delete data.runninghubApiKey;
      const id = data.taskId || doc.id;
      byId.set(id, { id: doc.id, ...data, ...(byId.get(id) || {}) });
    }
    return [...byId.values()]
      .sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")))
      .slice(0, limit);
  } catch (error) {
    console.warn(`Firestore list failed, using local tasks: ${error.message}`);
    firestoreMode = false;
    return localTasks;
  }
}
