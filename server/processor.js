import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findMp4Output, getRunningHubOutputs, getRunningHubStatus } from "./runninghub.js";
import { readSheetTasks, updateSheetTask } from "./sheets.js";
import { uploadVideoFromUrl } from "./storage.js";
import { getTask, listTasks, upsertTask } from "./taskStore.js";
import { config } from "./config.js";

const ACTIVE_STATUSES = new Set(["pending", "queued", "running", "processing", "error", ""]);
const COMPLETE_STATUSES = new Set(["success", "completed", "finished", "done"]);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localVideosDir = path.resolve(__dirname, "..", "outputs", "videos");

function nowIso() {
  return new Date().toISOString();
}

function safeFilename(value) {
  return String(value || "video")
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "video";
}

async function saveMp4Locally({ url, title, taskId }) {
  fs.mkdirSync(localVideosDir, { recursive: true });
  const base = safeFilename(title || taskId);
  const filename = base.toLowerCase().endsWith(".mp4") ? base : `${base}.mp4`;
  const localMp4Path = path.join(localVideosDir, filename);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download MP4 (${response.status})`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(localMp4Path, buffer);
  return { localMp4Path, finalName: filename };
}

async function loadSyncRows() {
  const sheetTasks = await readSheetTasks();
  if (sheetTasks.length > 0) return sheetTasks;

  const localTasks = await listTasks(200);
  return localTasks
    .filter((task) => task.taskId || task.id)
    .map((task) => ({
      rowIndex: null,
      taskId: task.taskId || task.id,
      fileName: task.fileName || task.finalName || "auto-date-title.mp4",
      status: task.status || "pending",
      finalUrl: task.finalUrl || "",
      updatedAt: task.updatedAt || "",
      message: task.message || task.title || "",
    }));
}

function isTaskNotFoundError(error) {
  const text = String(error?.message || error || "");
  return /APIKEY_TASK_NOT_FOUND|TASK_NOT_FOUND/i.test(text);
}

export async function syncPendingTasks() {
  const rows = await loadSyncRows();
  const results = [];

  for (const row of rows) {
    if (!ACTIVE_STATUSES.has(String(row.status || "").toLowerCase())) continue;
    if (String(row.taskId || "").startsWith("draft-")) continue;

    const taskRecord = {
      taskId: row.taskId,
      fileName: row.fileName,
      sheetRow: row.rowIndex,
      status: row.status,
      finalUrl: row.finalUrl,
      message: row.message,
    };

    try {
      const savedTask = await getTask(row.taskId);
      if (savedTask?.localMp4Path && fs.existsSync(savedTask.localMp4Path)) {
        taskRecord.status = "downloaded";
        taskRecord.localMp4Path = savedTask.localMp4Path;
        taskRecord.finalName = savedTask.finalName || path.basename(savedTask.localMp4Path);
        taskRecord.fileName = savedTask.fileName || taskRecord.finalName;
        taskRecord.message = savedTask.title || savedTask.message || row.message;
        await upsertTask({ ...savedTask, ...taskRecord });
        results.push({ taskId: row.taskId, status: "downloaded", localMp4Path: taskRecord.localMp4Path });
        continue;
      }

      const credentials = {
        apiKey: savedTask?.runninghubApiKey || config.runninghubApiKey,
        baseUrl: savedTask?.runninghubBaseUrl || config.runninghubBaseUrl,
      };
      const runningHubStatus = await getRunningHubStatus(row.taskId, credentials);
      taskRecord.runningHubStatus = runningHubStatus;

      if (String(runningHubStatus).toUpperCase() === "FAILED") {
        taskRecord.status = "failed";
        taskRecord.message = "RunningHub รายงานว่างานล้มเหลว — ลองโหลดกลับและส่งใหม่";
        await updateSheetTask(row.rowIndex, {
          status: "failed",
          updatedAt: nowIso(),
          message: taskRecord.message,
        });
      } else if (COMPLETE_STATUSES.has(String(runningHubStatus).toLowerCase())) {
        const outputs = await getRunningHubOutputs(row.taskId, credentials);
        const mp4Output = findMp4Output(outputs);

        if (mp4Output) {
          const sourceUrl = mp4Output.fileUrl || mp4Output.url;
          const title = savedTask?.title || row.message || row.fileName || row.taskId;
          const localSaved = await saveMp4Locally({
            url: sourceUrl,
            title,
            taskId: row.taskId,
          });
          taskRecord.status = "downloaded";
          taskRecord.finalUrl = sourceUrl;
          taskRecord.localMp4Path = localSaved.localMp4Path;
          taskRecord.finalName = localSaved.finalName;
          taskRecord.fileName = localSaved.finalName;
          taskRecord.message = title;

          try {
            const storageResult = await uploadVideoFromUrl({
              url: sourceUrl,
              taskId: row.taskId,
              title,
            });
            taskRecord.driveFileId = storageResult.driveFileId;
            taskRecord.storageBucket = storageResult.storageBucket;
            taskRecord.storageObject = storageResult.storageObject;
            taskRecord.message = `บันทึกในเครื่องแล้ว และอัปโหลดเข้า ${storageResult.provider}`;
          } catch (error) {
            console.warn(`Cloud storage upload failed for ${row.taskId}: ${error.message}`);
            taskRecord.message = `บันทึกในเครื่องแล้ว (ข้าม Cloud Storage: ${error.message})`;
          }

          await updateSheetTask(row.rowIndex, {
            status: "downloaded",
            finalUrl: sourceUrl,
            updatedAt: nowIso(),
            message: taskRecord.message,
          });
        } else {
          taskRecord.status = "running";
          taskRecord.message = `Finished but no MP4 output yet. RunningHub status: ${runningHubStatus}`;
          await updateSheetTask(row.rowIndex, {
            status: "running",
            updatedAt: nowIso(),
            message: taskRecord.message,
          });
        }
      } else {
        taskRecord.status = "running";
        taskRecord.message = `RunningHub รับงานแล้ว กำลังทำงานอยู่ (${runningHubStatus})`;
        await updateSheetTask(row.rowIndex, {
          status: "running",
          updatedAt: nowIso(),
          message: taskRecord.message,
        });
      }

      await upsertTask({ ...(savedTask || {}), ...taskRecord });
      results.push({ taskId: row.taskId, status: taskRecord.status, finalUrl: taskRecord.finalUrl, localMp4Path: taskRecord.localMp4Path });
    } catch (error) {
      const savedTask = await getTask(row.taskId).catch(() => null);
      if (savedTask?.localMp4Path && fs.existsSync(savedTask.localMp4Path)) {
        await upsertTask({
          ...savedTask,
          status: "downloaded",
          message: savedTask.title || savedTask.message || row.message,
        });
        results.push({ taskId: row.taskId, status: "downloaded", localMp4Path: savedTask.localMp4Path });
        continue;
      }

      if (isTaskNotFoundError(error)) {
        taskRecord.status = "expired";
        taskRecord.message = `${row.message || row.taskId} (หมดอายุบน RunningHub แล้ว ไม่มีไฟล์ในเครื่อง)`;
      } else {
        taskRecord.status = "error";
        taskRecord.message = error.message;
      }
      await upsertTask({ ...(savedTask || {}), ...taskRecord });
      await updateSheetTask(row.rowIndex, {
        status: taskRecord.status,
        updatedAt: nowIso(),
        message: String(taskRecord.message).slice(0, 400),
      });
      results.push({ taskId: row.taskId, status: taskRecord.status, message: taskRecord.message });
    }
  }

  return results;
}
