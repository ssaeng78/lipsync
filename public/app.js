const apiInput = document.querySelector("#apiBaseUrl");
const secretInput = document.querySelector("#schedulerSecret");
const elevenApiInput = document.querySelector("#elevenApiKey");
const voiceInput = document.querySelector("#voiceId");
const runninghubApiInput = document.querySelector("#runninghubApiKey");
const appIdInput = document.querySelector("#appId");
const scriptText = document.querySelector("#scriptText");
const imageFile = document.querySelector("#imageFile");
const taskTitleInput = document.querySelector("#taskTitle");
const longestSideInput = document.querySelector("#longestSide");
const audioPlayer = document.querySelector("#audioPlayer");
const audioHint = document.querySelector("#audioHint");
const taskResult = document.querySelector("#taskResult");
const runningHubBanner = document.querySelector("#runningHubBanner");
const runningHubBannerText = document.querySelector("#runningHubBannerText");
const runningHubBannerMeta = document.querySelector("#runningHubBannerMeta");
const runningHubBannerLink = document.querySelector("#runningHubBannerLink");
const saveApiButton = document.querySelector("#saveApiButton");
const refreshButton = document.querySelector("#refreshButton");
const generateButton = document.querySelector("#generateButton");
const startLipsyncButton = document.querySelector("#startLipsyncButton");
const syncButton = document.querySelector("#syncButton");
const selectAllCheckbox = document.querySelector("#selectAllCheckbox");
const downloadSelectedButton = document.querySelector("#downloadSelectedButton");
const downloadAllButton = document.querySelector("#downloadAllButton");
const historyList = document.querySelector("#historyList");
const errorText = document.querySelector("#errorText");
const subtitleVideoFile = document.querySelector("#subtitleVideoFile");
const burnSubtitleButton = document.querySelector("#burnSubtitleButton");
const transcribeVideoButton = document.querySelector("#transcribeVideoButton");
const subtitleResult = document.querySelector("#subtitleResult");
const includeTitle = document.querySelector("#includeTitle");
const includeSubtitle = document.querySelector("#includeSubtitle");
const includeBrandText = document.querySelector("#includeBrandText");
const includeInstituteText = document.querySelector("#includeInstituteText");
const instituteText = document.querySelector("#instituteText");
const instituteFieldWrap = document.querySelector("#instituteFieldWrap");
const titleColor = document.querySelector("#titleColor");
const subtitleColor = document.querySelector("#subtitleColor");
const subtitleSize = document.querySelector("#subtitleSize");
const subtitleFont = document.querySelector("#subtitleFont");
const subtitleTitle = document.querySelector("#subtitleTitle");
const titleFieldWrap = document.querySelector("#titleFieldWrap");
const titleColorWrap = document.querySelector("#titleColorWrap");
const subtitleStyleWrap = document.querySelector("#subtitleStyleWrap");
const subtitleHint = document.querySelector("#subtitleHint");
const includeZoom = document.querySelector("#includeZoom");
const zoomPercent = document.querySelector("#zoomPercent");
const zoomPercentWrap = document.querySelector("#zoomPercentWrap");
const zoomHint = document.querySelector("#zoomHint");
const activeCount = document.querySelector("#activeCount");
const downloadedCount = document.querySelector("#downloadedCount");
const introImageFile = document.querySelector("#introImageFile");
const introVideoFile = document.querySelector("#introVideoFile");
const pullStep4VideoButton = document.querySelector("#pullStep4VideoButton");
const introVideoHint = document.querySelector("#introVideoHint");
const prependIntroButton = document.querySelector("#prependIntroButton");
const introResult = document.querySelector("#introResult");
const coverTitle = document.querySelector("#coverTitle");
const coverFont = document.querySelector("#coverFont");
const coverFontSize = document.querySelector("#coverFontSize");
const coverLineSpacing = document.querySelector("#coverLineSpacing");
const coverOffsetX = document.querySelector("#coverOffsetX");
const coverOffsetY = document.querySelector("#coverOffsetY");
const pullCoverTitleButton = document.querySelector("#pullCoverTitleButton");
const generateCoverButton = document.querySelector("#generateCoverButton");
const coverPreviewWrap = document.querySelector("#coverPreviewWrap");
const coverPreview = document.querySelector("#coverPreview");
const coverDownloadLink = document.querySelector("#coverDownloadLink");
const coverEngineHint = document.querySelector("#coverEngineHint");
const coverResult = document.querySelector("#coverResult");

const tabLipsync = document.querySelector("#tabLipsync");
const tabScripts = document.querySelector("#tabScripts");
const viewLipsync = document.querySelector("#viewLipsync");
const viewScripts = document.querySelector("#viewScripts");
const scriptSourceText = document.querySelector("#scriptSourceText");
const generateScriptsButton = document.querySelector("#generateScriptsButton");
const useScriptInLipsyncButton = document.querySelector("#useScriptInLipsyncButton");
const scriptGenStatus = document.querySelector("#scriptGenStatus");
const scriptGenError = document.querySelector("#scriptGenError");
const scriptTitlesWrap = document.querySelector("#scriptTitlesWrap");
const scriptTitlesList = document.querySelector("#scriptTitlesList");
const scriptBodiesWrap = document.querySelector("#scriptBodiesWrap");
const scriptBodiesList = document.querySelector("#scriptBodiesList");

let selectedScriptBody = "";

function switchStudioView(viewName) {
  const isScripts = viewName === "scripts";
  tabLipsync?.classList.toggle("is-active", !isScripts);
  tabScripts?.classList.toggle("is-active", isScripts);
  tabLipsync?.setAttribute("aria-selected", String(!isScripts));
  tabScripts?.setAttribute("aria-selected", String(isScripts));
  if (viewLipsync) {
    viewLipsync.hidden = isScripts;
    viewLipsync.classList.toggle("is-active", !isScripts);
  }
  if (viewScripts) {
    viewScripts.hidden = !isScripts;
    viewScripts.classList.toggle("is-active", isScripts);
  }
}

tabLipsync?.addEventListener("click", () => switchStudioView("lipsync"));
tabScripts?.addEventListener("click", () => switchStudioView("scripts"));

async function copyText(value) {
  const text = String(value || "");
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function renderScriptResults({ titles = [], scripts = [] } = {}) {
  scriptTitlesList.innerHTML = "";
  scriptBodiesList.innerHTML = "";
  selectedScriptBody = "";
  useScriptInLipsyncButton.disabled = true;

  titles.forEach((title, index) => {
    const card = document.createElement("div");
    card.className = "scriptCard";
    card.setAttribute("role", "button");
    card.tabIndex = 0;
    card.innerHTML = `
      <div class="scriptCardHeader">
        <strong>หัวข้อ ${index + 1}</strong>
        <div class="scriptCardActions">
          <button type="button" class="secondaryButton" data-copy>คัดลอก</button>
          <button type="button" class="secondaryButton" data-use-title>ใช้เป็นชื่อเรื่อง</button>
        </div>
      </div>
      <p class="scriptTitleText"></p>
    `;
    card.querySelector(".scriptTitleText").textContent = title;

    const selectTitleCard = () => {
      scriptTitlesList.querySelectorAll(".scriptCard").forEach((el) => el.classList.remove("is-selected"));
      card.classList.add("is-selected");
    };

    card.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      selectTitleCard();
      scriptGenStatus.textContent = `เลือกหัวข้อ ${index + 1} แล้ว`;
      scriptGenStatus.className = "result";
    });
    card.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      if (event.target !== card) return;
      event.preventDefault();
      selectTitleCard();
      scriptGenStatus.textContent = `เลือกหัวข้อ ${index + 1} แล้ว`;
      scriptGenStatus.className = "result";
    });
    card.querySelector("[data-copy]").addEventListener("click", async () => {
      await copyText(title);
      scriptGenStatus.textContent = `คัดลอกหัวข้อ ${index + 1} แล้ว`;
      scriptGenStatus.className = "result";
    });
    card.querySelector("[data-use-title]").addEventListener("click", () => {
      selectTitleCard();
      if (subtitleTitle) subtitleTitle.value = title;
      if (coverTitle) coverTitle.value = title;
      if (taskTitleInput) taskTitleInput.value = title.replace(/\n+/g, " ").trim();
      scriptGenStatus.textContent = `ใช้หัวข้อ ${index + 1} เป็นชื่อเรื่องแล้ว (ขั้นตอน 3–5)`;
      scriptGenStatus.className = "result";
    });
    scriptTitlesList.append(card);
  });

  scripts.forEach((item, index) => {
    const body = typeof item === "string" ? item : (item.body || "");
    const style = typeof item === "string" ? `แบบที่ ${index + 1}` : (item.style || `แบบที่ ${index + 1}`);
    const card = document.createElement("div");
    card.className = "scriptCard";
    card.innerHTML = `
      <div class="scriptCardHeader">
        <strong></strong>
        <div class="scriptCardActions">
          <button type="button" class="secondaryButton" data-select>เลือก</button>
          <button type="button" class="secondaryButton" data-copy>คัดลอก</button>
        </div>
      </div>
      <p class="scriptCardBody"></p>
    `;
    card.querySelector("strong").textContent = style;
    card.querySelector(".scriptCardBody").textContent = body;
    card.querySelector("[data-copy]").addEventListener("click", async () => {
      await copyText(body);
      scriptGenStatus.textContent = `คัดลอกสคริปต์ ${index + 1} แล้ว`;
      scriptGenStatus.className = "result";
    });
    card.querySelector("[data-select]").addEventListener("click", () => {
      selectedScriptBody = body;
      scriptBodiesList.querySelectorAll(".scriptCard").forEach((el) => el.classList.remove("is-selected"));
      card.classList.add("is-selected");
      useScriptInLipsyncButton.disabled = !selectedScriptBody;
      scriptGenStatus.textContent = `เลือกสคริปต์ ${index + 1} แล้ว — กดส่งไป Lipsync ได้`;
      scriptGenStatus.className = "result";
    });
    scriptBodiesList.append(card);
  });

  scriptTitlesWrap.hidden = titles.length === 0;
  scriptBodiesWrap.hidden = scripts.length === 0;
}

generateScriptsButton?.addEventListener("click", async () => {
  const text = scriptSourceText.value.trim();
  scriptGenError.textContent = "";
  scriptGenStatus.textContent = "";
  scriptGenStatus.className = "result";

  if (!text) {
    scriptGenError.textContent = "กรุณาใส่ข้อความธรรมะก่อน";
    return;
  }

  setBusy(generateScriptsButton, true, "กำลังสร้าง...");
  try {
    const data = await request("/api/scripts/generate", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
    renderScriptResults(data);
    const modelLabel = data.model ? ` · ${data.model}` : "";
    scriptGenStatus.textContent = `สร้างสคริปต์สำเร็จ${modelLabel}`;
  } catch (error) {
    scriptGenError.textContent = error.message || "สร้างสคริปต์ไม่สำเร็จ";
    scriptTitlesWrap.hidden = true;
    scriptBodiesWrap.hidden = true;
  } finally {
    setBusy(generateScriptsButton, false, "สร้างสคริปต์ 3 แบบ");
  }
});

useScriptInLipsyncButton?.addEventListener("click", () => {
  if (!selectedScriptBody) return;
  scriptText.value = selectedScriptBody;
  switchStudioView("lipsync");
  scriptGenStatus.textContent = "ส่งสคริปต์ไปขั้นตอนที่ 1 แล้ว";
  scriptGenStatus.className = "result";
  scriptText.scrollIntoView({ behavior: "smooth", block: "center" });
});

function syncBurnOptionFields() {
  const wantTitle = includeTitle.checked;
  const wantSubtitle = includeSubtitle.checked;
  const wantInstituteText = includeInstituteText.checked;
  const wantZoom = includeZoom.checked;
  const titleRow = includeTitle.closest(".burnOptionRow");
  const subtitleRow = includeSubtitle.closest(".burnOptionRow");
  const zoomRow = includeZoom.closest(".burnOptionRow");
  if (titleRow) titleRow.classList.toggle("is-disabled", !wantTitle);
  if (subtitleRow) subtitleRow.classList.toggle("is-disabled", !wantSubtitle);
  if (zoomRow) zoomRow.classList.toggle("is-disabled", !wantZoom);
  if (subtitleStyleWrap) subtitleStyleWrap.classList.toggle("is-disabled", !wantSubtitle);
  if (titleFieldWrap) titleFieldWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (titleColorWrap) titleColorWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (instituteFieldWrap) instituteFieldWrap.style.opacity = wantInstituteText ? "1" : "0.45";
  if (subtitleStyleWrap) subtitleStyleWrap.style.opacity = wantSubtitle ? "1" : "0.45";
  if (subtitleHint) subtitleHint.style.opacity = wantSubtitle ? "1" : "0.45";
  if (zoomPercentWrap) zoomPercentWrap.style.opacity = wantZoom ? "1" : "0.45";
  if (zoomHint) zoomHint.style.opacity = wantZoom ? "1" : "0.45";
  subtitleTitle.disabled = !wantTitle;
  titleColor.disabled = !wantTitle;
  instituteText.disabled = !wantInstituteText;
  subtitleColor.disabled = !wantSubtitle;
  subtitleSize.disabled = !wantSubtitle;
  subtitleFont.disabled = !wantSubtitle;
  zoomPercent.disabled = !wantZoom;
}

includeTitle.addEventListener("change", syncBurnOptionFields);
includeSubtitle.addEventListener("change", syncBurnOptionFields);
includeInstituteText.addEventListener("change", syncBurnOptionFields);
includeZoom.addEventListener("change", syncBurnOptionFields);
syncBurnOptionFields();

/** Derive a readable Step 4 title from an MP4 filename (Thai kept; digits/prefixes stripped). */
function titleFromVideoFilename(filename) {
  if (!filename || typeof filename !== "string") return "";
  let name = filename.replace(/^.*[\\/]/, "");
  name = name.replace(/\.[^.]+$/i, "");
  name = name.replace(/^subtitled[-_\s]+/i, "");
  // Common date/batch prefixes e.g. 22_07A, 2024-07-22, RH_12345_
  name = name.replace(/^\d{1,4}[-_]\d{0,4}[A-Za-z]?\d*[-_\s]*/g, "");
  name = name.replace(/^[A-Za-z]{1,4}[-_]?\d+[-_\s]+/g, "");
  name = name.replace(/\d+/g, "");
  name = name.replace(/[_]+/g, " ").replace(/[-]+/g, " ");
  name = name.replace(/[ \t\f\v]+/g, " ").replace(/^\s+|\s+$/g, "");
  // Keep existing newlines if present; otherwise one line (no forced multi-line split)
  name = name
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t\f\v]+/g, " ").replace(/^\s+|\s+$/g, ""))
    .filter(Boolean)
    .join("\n");
  return name;
}

function fillTitleFromSelectedVideo() {
  const file = subtitleVideoFile.files?.[0];
  if (!file) return;
  const derived = titleFromVideoFilename(file.name);
  if (!derived) return;
  subtitleTitle.value = derived;
  syncCoverTitleFromStep4({ force: false });
}

subtitleVideoFile.addEventListener("change", fillTitleFromSelectedVideo);

let generatedAudioBlob = null;
let generatedAudioDuration = null;
let step4VideoBlob = null;
let step4VideoFilename = "";
let step6VideoBlob = null;
let step6VideoFilename = "";
let latestCoverBlob = null;
let latestCoverFilename = "";
let latestTasks = [];
const selectedTaskIds = new Set();

const DEFAULT_API_BASE_URL = window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1")
  ? window.location.origin
  : "https://runninghub-auto-lipsync-897704380534.asia-southeast1.run.app";
const DEFAULT_SCHEDULER_SECRET = "lipsync-secret";

const defaults = {
  apiUrl: localStorage.getItem("runninghubApiBaseUrl") || DEFAULT_API_BASE_URL,
  schedulerSecret: localStorage.getItem("runninghubSchedulerSecret") || DEFAULT_SCHEDULER_SECRET,
  elevenApiKey: localStorage.getItem("elevenlabsApiKey") || "",
  voiceId: localStorage.getItem("elevenlabsVoiceId") || "MiSKw9muNFCARAc67m5w",
  runninghubApiKey: localStorage.getItem("runninghubApiKey") || "",
  appId: localStorage.getItem("runninghubAppId") || "1958603650090299393",
};

apiInput.value = defaults.apiUrl;
secretInput.value = defaults.schedulerSecret;
elevenApiInput.value = defaults.elevenApiKey;
voiceInput.value = defaults.voiceId;
runninghubApiInput.value = defaults.runninghubApiKey;
appIdInput.value = defaults.appId;

async function loadServerDefaults() {
  try {
    const response = await fetch(`${apiBaseUrl()}/api/defaults`);
    if (!response.ok) return;
    const payload = await response.json();
    if (payload.elevenlabsApiKey) {
      elevenApiInput.value = payload.elevenlabsApiKey;
      localStorage.setItem("elevenlabsApiKey", payload.elevenlabsApiKey);
    }
    if (payload.elevenlabsVoiceId) {
      voiceInput.value = payload.elevenlabsVoiceId;
      localStorage.setItem("elevenlabsVoiceId", payload.elevenlabsVoiceId);
    }
    if (payload.runninghubApiKey) {
      runninghubApiInput.value = payload.runninghubApiKey;
      localStorage.setItem("runninghubApiKey", payload.runninghubApiKey);
    }
    if (payload.runninghubWebappId) {
      appIdInput.value = payload.runninghubWebappId;
      localStorage.setItem("runninghubAppId", payload.runninghubWebappId);
    }
    if (payload.schedulerSecret) {
      secretInput.value = payload.schedulerSecret;
      localStorage.setItem("runninghubSchedulerSecret", payload.schedulerSecret);
    }
  } catch {
    // Keep local defaults when the API is unreachable.
  }
}

function apiBaseUrl() {
  return apiInput.value.trim().replace(/\/$/, "");
}

function setBusy(element, busy, label) {
  element.disabled = busy;
  element.textContent = busy ? "กำลังทำงาน..." : label;
}

function statusClass(status) {
  const normalized = String(status || "pending").toLowerCase();
  if (normalized === "downloaded" || normalized === "success") return "status downloaded";
  if (normalized === "error" || normalized === "failed" || normalized === "expired") return "status failed";
  if (normalized === "running" || normalized === "processing") return "status running";
  return "status pending";
}

function isDownloadable(task) {
  return Boolean(task?.downloadUrl) && ["downloaded", "success"].includes(String(task.status || "").toLowerCase());
}

function timeValue(task) {
  const value = Date.parse(task.updatedAt || "");
  return Number.isFinite(value) ? value : 0;
}

async function request(path, options = {}) {
  const baseUrl = apiBaseUrl();
  if (!baseUrl) throw new Error("ใส่ Cloud Run API URL ก่อน");

  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (path === "/api/sync" && secretInput.value.trim()) {
    headers["x-scheduler-secret"] = secretInput.value.trim();
  }

  const response = await fetch(`${baseUrl}${path}`, { headers, ...options });
  const raw = await response.text();
  let payload = {};

  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    payload = { error: raw };
  }

  if (!response.ok) {
    throw new Error(payload.error || `Request failed (${response.status}).`);
  }
  return payload;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char]));
}

function renderRows(tasks) {
  latestTasks = [...tasks];
  const visibleTasks = [...tasks]
    .filter((task) => String(task.status || "").toLowerCase() !== "hidden")
    .sort((first, second) => timeValue(second) - timeValue(first));
  const downloadableTasks = visibleTasks.filter((task) => isDownloadable(task));
  const active = visibleTasks.filter((task) => !isDownloadable(task)).length;
  activeCount.textContent = active;
  downloadedCount.textContent = downloadableTasks.length;
  selectAllCheckbox.disabled = downloadableTasks.length === 0;
  selectAllCheckbox.checked = downloadableTasks.length > 0 && downloadableTasks.every((task) => selectedTaskIds.has(task.taskId));
  downloadSelectedButton.disabled = !downloadableTasks.some((task) => selectedTaskIds.has(task.taskId));
  downloadAllButton.disabled = downloadableTasks.length === 0;

  if (visibleTasks.length === 0) {
    historyList.innerHTML = '<div class="empty">ยังไม่มีประวัติการทำงาน</div>';
    return;
  }

  historyList.innerHTML = visibleTasks.map((task) => `
    <article class="historyItem">
      <div class="historyMain">
        <div class="historyIdentity">
          ${isDownloadable(task) ? `<label class="pickBox"><input class="taskPick" type="checkbox" data-task-id="${escapeHtml(task.taskId)}" ${selectedTaskIds.has(task.taskId) ? "checked" : ""} /><span></span></label>` : '<span class="pickSpacer"></span>'}
          <div>
          <span class="${statusClass(task.status)}">${escapeHtml(task.status || "pending")}</span>
          <h3>${escapeHtml(task.title || task.message || task.fileName || "RunningHub task")}</h3>
          </div>
        </div>
        <div class="historyActions">
          <div class="historyTime">${escapeHtml(task.updatedAt || "-")}</div>
          ${isDownloadable(task) ? `<button class="downloadHistoryButton" data-download-url="${escapeHtml(task.downloadUrl)}" data-file-name="${escapeHtml(task.finalName || task.fileName || "video.mp4")}" type="button">ดาวน์โหลด</button>` : ""}
          <button class="deleteHistoryButton" data-task-id="${escapeHtml(task.taskId)}" type="button">ลบ</button>
        </div>
      </div>
      <dl>
        <div>
          <dt>taskId</dt>
          <dd class="mono">${escapeHtml(task.taskId)}</dd>
        </div>
        <div>
          <dt>ไฟล์ปลายทาง</dt>
          <dd>${escapeHtml(task.finalName || task.fileName || "ตั้งชื่อเป็นวันที่+ตัวอักษร+ชื่องานอัตโนมัติ")}</dd>
        </div>
        <div>
          <dt>ไฟล์ในเครื่อง</dt>
          <dd class="urlCell">${isDownloadable(task) ? `<a href="${escapeHtml(task.downloadUrl)}" data-download-url="${escapeHtml(task.downloadUrl)}" data-file-name="${escapeHtml(task.finalName || task.fileName || "video.mp4")}" class="downloadLink">ดาวน์โหลดไฟล์</a>` : (String(task.status).toLowerCase() === "expired" ? "ไม่มีไฟล์ในเครื่อง (งานหมดอายุบน RunningHub)" : "รอไฟล์เสร็จ")}</dd>
        </div>
      </dl>
    </article>
  `).join("");
}

function updateLipsyncReady() {
  startLipsyncButton.disabled = !taskTitleInput.value.trim();
}

function hideRunningHubBanner() {
  runningHubBanner.hidden = true;
  runningHubBannerText.textContent = "RunningHub รับงานแล้ว กำลังทำงานอยู่";
  runningHubBannerMeta.textContent = "";
}

function showRunningHubBanner({ message, taskId, runningHubStatus, billTaskUrl }) {
  runningHubBanner.hidden = false;
  runningHubBannerText.textContent = message || "RunningHub รับงานแล้ว กำลังทำงานอยู่";
  runningHubBannerMeta.textContent = [
    taskId ? `taskId: ${taskId}` : "",
    runningHubStatus ? `สถานะ: ${runningHubStatus}` : "",
  ].filter(Boolean).join(" · ");
  if (billTaskUrl) runningHubBannerLink.href = billTaskUrl;
}

async function confirmRunningHubOnSite(taskId) {
  try {
    const payload = await request(`/api/tasks/${encodeURIComponent(taskId)}/runninghub-status`);
    if (payload.accepted || payload.completed) {
      showRunningHubBanner(payload);
    }
    return payload;
  } catch {
    return null;
  }
}

function clearSubmittedForm() {
  scriptText.value = "";
  generatedAudioBlob = null;
  generatedAudioDuration = null;
  audioPlayer.removeAttribute("src");
  audioPlayer.load();
  audioHint.textContent = "ยังไม่มีไฟล์เสียง";
  imageFile.value = "";
  taskTitleInput.value = "";
  updateLipsyncReady();
}

async function loadTasks() {
  errorText.textContent = "";
  setBusy(refreshButton, true, "↻");
  try {
    const payload = await request("/api/tasks");
    renderRows(payload.sheetTasks || []);
  } catch (error) {
    errorText.textContent = error.message;
  } finally {
    setBusy(refreshButton, false, "↻");
  }
}

function base64ToBlob(base64, mimeType) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mimeType });
}

function downloadableTasks() {
  return latestTasks
    .filter((task) => String(task.status || "").toLowerCase() !== "hidden")
    .filter((task) => isDownloadable(task))
    .sort((first, second) => timeValue(second) - timeValue(first));
}

function absoluteDownloadUrl(downloadUrl) {
  if (/^https?:\/\//.test(downloadUrl)) return downloadUrl;
  return `${apiBaseUrl()}${downloadUrl}`;
}

function triggerDownload(downloadUrl, filename) {
  const link = document.createElement("a");
  link.href = absoluteDownloadUrl(downloadUrl);
  link.download = filename || "";
  link.rel = "noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

async function downloadBulk(tasks) {
  if (tasks.length === 0) {
    errorText.textContent = "ยังไม่มีไฟล์ที่ดาวน์โหลดได้";
    return;
  }
  errorText.textContent = "";

  const response = await fetch(`${apiBaseUrl()}/api/download-bulk`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taskIds: tasks.map((task) => task.taskId) }),
  });

  if (!response.ok) {
    const raw = await response.text();
    try {
      const payload = JSON.parse(raw);
      throw new Error(payload.error || "ดาวน์โหลดไฟล์รวมไม่สำเร็จ");
    } catch {
      throw new Error(raw || "ดาวน์โหลดไฟล์รวมไม่สำเร็จ");
    }
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `runninghub-download-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

saveApiButton.addEventListener("click", () => {
  localStorage.setItem("runninghubApiBaseUrl", apiBaseUrl());
  localStorage.setItem("runninghubSchedulerSecret", secretInput.value.trim());
  localStorage.setItem("elevenlabsApiKey", elevenApiInput.value.trim());
  localStorage.setItem("elevenlabsVoiceId", voiceInput.value.trim());
  localStorage.setItem("runninghubApiKey", runninghubApiInput.value.trim());
  localStorage.setItem("runninghubAppId", appIdInput.value.trim());
  loadTasks();
});

refreshButton.addEventListener("click", loadTasks);
historyList.addEventListener("click", async (event) => {
  const downloadButton = event.target.closest(".downloadHistoryButton");
  if (downloadButton) {
    event.preventDefault();
    triggerDownload(downloadButton.dataset.downloadUrl, downloadButton.dataset.fileName);
    return;
  }

  const downloadLink = event.target.closest(".downloadLink");
  if (downloadLink) {
    event.preventDefault();
    triggerDownload(downloadLink.dataset.downloadUrl, downloadLink.dataset.fileName);
    return;
  }

  const button = event.target.closest(".deleteHistoryButton");
  if (!button) return;

  const taskId = button.dataset.taskId;
  if (!taskId) return;

  errorText.textContent = "";
  setBusy(button, true, "ลบ");
  try {
    await request(`/api/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE" });
    await loadTasks();
  } catch (error) {
    errorText.textContent = error.message;
    setBusy(button, false, "ลบ");
  }
});
historyList.addEventListener("change", (event) => {
  const checkbox = event.target.closest(".taskPick");
  if (!checkbox) return;

  if (checkbox.checked) selectedTaskIds.add(checkbox.dataset.taskId);
  else selectedTaskIds.delete(checkbox.dataset.taskId);
  renderRows(latestTasks);
});
imageFile.addEventListener("change", updateLipsyncReady);
taskTitleInput.addEventListener("input", updateLipsyncReady);

selectAllCheckbox.addEventListener("change", () => {
  const tasks = downloadableTasks();
  selectedTaskIds.clear();
  if (selectAllCheckbox.checked) tasks.forEach((task) => selectedTaskIds.add(task.taskId));
  renderRows(latestTasks);
});

downloadSelectedButton.addEventListener("click", async () => {
  try {
    await downloadBulk(downloadableTasks().filter((task) => selectedTaskIds.has(task.taskId)));
  } catch (error) {
    errorText.textContent = error.message;
  }
});

downloadAllButton.addEventListener("click", async () => {
  try {
    await downloadBulk(downloadableTasks());
  } catch (error) {
    errorText.textContent = error.message;
  }
});

audioPlayer.addEventListener("loadedmetadata", () => {
  generatedAudioDuration = Number.isFinite(audioPlayer.duration) ? audioPlayer.duration : null;
});

generateButton.addEventListener("click", async () => {
  errorText.textContent = "";
  taskResult.textContent = "";
  setBusy(generateButton, true, "สร้างเสียง");
  try {
    const payload = await request("/api/tts", {
      method: "POST",
      body: JSON.stringify({
        text: scriptText.value.trim(),
        apiKey: elevenApiInput.value.trim(),
        voiceId: voiceInput.value.trim(),
      }),
    });
    generatedAudioBlob = base64ToBlob(payload.audioBase64, payload.mimeType || "audio/mpeg");
    audioPlayer.src = URL.createObjectURL(generatedAudioBlob);
    audioHint.textContent = "สร้างเสียงเรียบร้อย กด play เพื่อตรวจฟังก่อนส่ง";
    updateLipsyncReady();
  } catch (error) {
    errorText.textContent = error.message;
  } finally {
    setBusy(generateButton, false, "สร้างเสียง");
  }
});

startLipsyncButton.addEventListener("click", async () => {
  errorText.textContent = "";
  taskResult.textContent = "";
  hideRunningHubBanner();
  setBusy(startLipsyncButton, true, "ส่งเข้า RunningHub");
  try {
    const form = new FormData();
    const frames = generatedAudioDuration ? Math.ceil(generatedAudioDuration * 25) : 1992;
    const title = taskTitleInput.value.trim();
    if (!title) {
      errorText.textContent = "ใส่ชื่องานด้วย";
      return;
    }
    if (!generatedAudioBlob) {
      errorText.textContent = "สร้างเสียงก่อน";
      return;
    }
    if (!imageFile.files?.[0]) {
      errorText.textContent = "ใส่รูปต้นแบบก่อน";
      return;
    }
    form.set("image", imageFile.files[0]);
    form.set("audio", generatedAudioBlob, "elevenlabs-v3-enhance.mp3");
    form.set("runninghubApiKey", runninghubApiInput.value.trim());
    form.set("appId", appIdInput.value.trim());
    form.set("title", title);
    form.set("frames", String(frames));
    form.set("longestSide", String(longestSideInput?.value || "1280"));

    const payload = await request("/api/lipsync", {
      method: "POST",
      body: form,
    });
    taskResult.textContent = `taskId: ${payload.taskId}`;

    if (payload.accepted) {
      showRunningHubBanner(payload);
    } else {
      taskResult.textContent = `taskId: ${payload.taskId} · กำลังยืนยันกับ RunningHub...`;
      const confirmed = await confirmRunningHubOnSite(payload.taskId);
      if (!confirmed?.accepted && !confirmed?.completed) {
        showRunningHubBanner({
          message: payload.message || "ส่งงานแล้ว รอ RunningHub รับงาน",
          taskId: payload.taskId,
          runningHubStatus: payload.runningHubStatus || confirmed?.runningHubStatus,
          billTaskUrl: payload.billTaskUrl,
        });
      }
    }

    clearSubmittedForm();
    await loadTasks();
  } catch (error) {
    errorText.textContent = error.message;
  } finally {
    setBusy(startLipsyncButton, false, "ส่งเข้า RunningHub");
    updateLipsyncReady();
  }
});

syncButton.addEventListener("click", async () => {
  errorText.textContent = "";
  setBusy(syncButton, true, "เช็กตอนนี้");
  try {
    await request("/api/sync", { method: "POST" });
    await loadTasks();
  } catch (error) {
    errorText.textContent = error.message;
  } finally {
    setBusy(syncButton, false, "เช็กตอนนี้");
  }
});

burnSubtitleButton.addEventListener("click", async () => {
  errorText.textContent = "";
  subtitleResult.textContent = "";
  subtitleResult.className = "result";
  
  const videoFile = subtitleVideoFile.files?.[0];
  const text = scriptText.value.trim();
  const wantTitle = includeTitle.checked;
  const wantSubtitle = includeSubtitle.checked;
  const wantBrandText = includeBrandText.checked;
  const wantInstituteText = includeInstituteText.checked;
  const wantZoom = includeZoom.checked;
  const titleText = subtitleTitle.value.replace(/^\s+|\s+$/g, "");
  const instituteTextVal = instituteText.value.replace(/^\s+|\s+$/g, "");
  const zoomPercentVal = Number(zoomPercent.value);
  const zoomPercentSafe = Number.isFinite(zoomPercentVal) ? Math.min(300, Math.max(100, zoomPercentVal)) : 125;
  
  if (!videoFile) {
    subtitleResult.textContent = "กรุณาเลือกไฟล์วิดีโอก่อน";
    subtitleResult.className = "result error";
    return;
  }
  if (!wantTitle && !wantSubtitle && !wantBrandText && !wantInstituteText) {
    subtitleResult.textContent = "เลือกอย่างน้อยหนึ่งอย่าง: ชื่อเรื่อง, ซับไตเติล, ข้อความเณรน้อยร้อยธรรม หรือข้อความสถาบันวิปัสสนาวิชาลัย";
    subtitleResult.className = "result error";
    return;
  }
  if (wantTitle && !titleText) {
    subtitleResult.textContent = "ติ๊กใส่ชื่อเรื่องแล้ว กรุณากรอกชื่อเรื่องด้วย";
    subtitleResult.className = "result error";
    return;
  }
  if (wantSubtitle && !text) {
    subtitleResult.textContent = "ติ๊กใส่ซับไตเติลแล้ว กรุณากรอกบทพูดในขั้นตอนที่ 1 ก่อน";
    subtitleResult.className = "result error";
    return;
  }
  if (wantInstituteText && !instituteTextVal) {
    subtitleResult.textContent = "ติ๊กใส่ข้อความสถาบันแล้ว กรุณากรอกข้อความด้วย";
    subtitleResult.className = "result error";
    return;
  }
  if (wantZoom && zoomPercentSafe < 100) {
    subtitleResult.textContent = "ระดับซูมต้องอย่างน้อย 100%";
    subtitleResult.className = "result error";
    return;
  }
  
  setBusy(burnSubtitleButton, true, "เริ่มทำงาน ขั้นตอนที่สี่");
  const progressId = Date.now().toString();
  let pollInterval;
  
  try {
    const form = new FormData();
    form.set("video", videoFile);
    form.set("text", wantSubtitle ? text : "");
    form.set("includeTitle", wantTitle ? "1" : "0");
    form.set("includeSubtitle", wantSubtitle ? "1" : "0");
    form.set("includeBrandText", wantBrandText ? "1" : "0");
    form.set("includeInstituteText", wantInstituteText ? "1" : "0");
    form.set("instituteText", wantInstituteText ? instituteTextVal : "");
    form.set("includeZoom", wantZoom ? "1" : "0");
    form.set("zoomPercent", String(zoomPercentSafe || 125));
    form.set("titleColor", titleColor.value);
    form.set("color", subtitleColor.value);
    form.set("size", subtitleSize.value);
    form.set("font", subtitleFont.value);
    form.set("title", wantTitle ? titleText : "");
    form.set("progressId", progressId);
    
    pollInterval = setInterval(async () => {
      try {
        const baseUrl = apiBaseUrl();
        const statusRes = await fetch(`${baseUrl}/api/burn-subtitles-status/${progressId}`);
        if (statusRes.ok) {
          const state = await statusRes.json();
          if (state.status === "processing") {
            burnSubtitleButton.textContent = `กำลังทำงาน... (${state.progress}%)`;
          }
        }
      } catch (e) {
        console.error("Polling error:", e);
      }
    }, 500);
    
    const baseUrl = apiBaseUrl();
    const response = await fetch(`${baseUrl}/api/burn-subtitles`, {
      method: "POST",
      body: form
    });
    
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || "เกิดข้อผิดพลาดในการรัน FFmpeg ใส่ซับไตเติล");
    }
    
    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);
    
    const filename = "subtitled-" + (videoFile.name || "video.mp4");
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);
    
    step4VideoBlob = blob;
    step4VideoFilename = filename;
    updateIntroVideoHint();

    subtitleResult.textContent = "ใส่ชื่อเรื่อง / ซับไตเติลสำเร็จและดาวน์โหลดแล้ว! ไปขั้นตอนที่ 5 สร้างรูปหน้าปก แล้วไปขั้นตอนที่ 6 แปะรูปนำหน้าคลิปได้เลย";
  } catch (error) {
    subtitleResult.textContent = error.message;
    subtitleResult.className = "result error";
  } finally {
    if (pollInterval) clearInterval(pollInterval);
    setBusy(burnSubtitleButton, false, "เริ่มทำงาน ขั้นตอนที่สี่");
  }
});

transcribeVideoButton.addEventListener("click", async () => {
  errorText.textContent = "";
  subtitleResult.textContent = "";
  subtitleResult.className = "result";
  
  const videoFile = subtitleVideoFile.files?.[0];
  const apiKey = elevenApiInput.value.trim();
  
  if (!videoFile) {
    subtitleResult.textContent = "กรุณาเลือกไฟล์วิดีโอก่อน";
    subtitleResult.className = "result error";
    return;
  }
  
  setBusy(transcribeVideoButton, true, "กำลังดึงบทพูด...");
  try {
    const form = new FormData();
    form.set("file", videoFile);
    form.set("apiKey", apiKey);
    
    const baseUrl = apiBaseUrl();
    const response = await fetch(`${baseUrl}/api/transcribe`, {
      method: "POST",
      body: form
    });
    
    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || "เกิดข้อผิดพลาดในการดึงบทพูด");
    }
    
    const data = await response.json();
    if (!data.text) {
      throw new Error("ElevenLabs ไม่พบข้อมูลบทพูดในไฟล์นี้");
    }
    
    scriptText.value = data.text;
    subtitleResult.textContent = "ดึงบทพูดสำเร็จและนำไปใส่ในขั้นตอนที่ 1 แล้ว! คุณสามารถแก้ไขข้อความในขั้นตอนที่ 1 ได้ก่อนเริ่มใส่ซับไตเติล";
    
  } catch (error) {
    subtitleResult.textContent = error.message;
    subtitleResult.className = "result error";
  } finally {
    setBusy(transcribeVideoButton, false, "ดึงบทพูดจากวิดีโอนี้ (ถอดเสียง)");
  }
});

function syncCoverTitleFromStep4({ force = false } = {}) {
  if (!coverTitle) return;
  const fromStep4 = subtitleTitle.value.replace(/^\s+|\s+$/g, "");
  if (!fromStep4) return;
  if (force || !coverTitle.value.trim()) {
    coverTitle.value = fromStep4;
  }
}

function clearStep6PulledVideo() {
  step6VideoBlob = null;
  step6VideoFilename = "";
}

function updateIntroVideoHint() {
  const pickedFile = introVideoFile.files?.[0];
  if (pickedFile) {
    introVideoHint.textContent = `ใช้ไฟล์ที่อัปโหลด: ${pickedFile.name}`;
    return;
  }
  if (step6VideoBlob) {
    introVideoHint.textContent = `ดึงจากขั้นตอนที่ 4 แล้ว: ${step6VideoFilename || "subtitled-video.mp4"}`;
    return;
  }
  const step4Ready = step4VideoBlob ? " (ขั้นตอนที่ 4 พร้อมแล้ว — กดปุ่มด้านบนเพื่อดึง)" : "";
  introVideoHint.textContent = `ยังไม่มีไฟล์วิดีโอ — กดปุ่มดึงจากขั้นตอนที่ 4 หรืออัปโหลด MP4${step4Ready}`;
}

function suggestCoverForStep6(blob, filename) {
  if (!introImageFile || !blob) return;
  try {
    const file = new File([blob], filename || "cover.png", { type: blob.type || "image/png" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    introImageFile.files = transfer.files;
  } catch (error) {
    console.warn("Could not auto-fill Step 6 intro image:", error);
  }
}

pullCoverTitleButton?.addEventListener("click", () => {
  syncCoverTitleFromStep4({ force: true });
  if (coverResult) {
    coverResult.className = "result";
    coverResult.textContent = coverTitle.value.trim()
      ? "ดึงชื่อเรื่องจากขั้นตอนที่ 4 แล้ว"
      : "ขั้นตอนที่ 4 ยังไม่มีชื่อเรื่อง";
  }
});

subtitleTitle.addEventListener("input", () => {
  syncCoverTitleFromStep4({ force: false });
});

syncCoverTitleFromStep4({ force: true });

async function loadCoverFonts() {
  if (!coverFont) return;
  try {
    const baseUrl = apiBaseUrl();
    const response = await fetch(`${baseUrl}/api/covers/fonts`);
    if (!response.ok) return;
    const data = await response.json();
    const fonts = Array.isArray(data.fonts) ? data.fonts : [];
    if (fonts.length === 0) return;
    const previous = coverFont.value;
    coverFont.innerHTML = "";
    for (const font of fonts) {
      const option = document.createElement("option");
      option.value = font.id;
      option.textContent = font.label;
      if (font.default || font.id === previous) option.selected = true;
      coverFont.append(option);
    }
    if (previous && fonts.some((font) => font.id === previous)) {
      coverFont.value = previous;
    }
  } catch (error) {
    console.warn("loadCoverFonts failed:", error);
  }
}

generateCoverButton?.addEventListener("click", async () => {
  errorText.textContent = "";
  coverResult.textContent = "";
  coverResult.className = "result";

  syncCoverTitleFromStep4({ force: false });
  const titleText = coverTitle.value.replace(/^\s+|\s+$/g, "");
  if (!titleText) {
    coverResult.textContent = "กรุณาใส่ชื่อเรื่องหน้าปก หรือดึงจากขั้นตอนที่ 4";
    coverResult.className = "result error";
    return;
  }

  setBusy(generateCoverButton, true, "กำลังสร้างรูปหน้าปก...");
  try {
    const baseUrl = apiBaseUrl();
    const response = await fetch(`${baseUrl}/api/covers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: titleText,
        mode: "step5",
        preferOpenAI: "0",
        fontId: coverFont?.value || "google-sans-variable",
        fontSize: Number(coverFontSize?.value || 48),
        lineSpacing: Number(coverLineSpacing?.value || 1.35),
        offsetX: Number(coverOffsetX?.value || -10),
        offsetY: Number(coverOffsetY?.value || 14),
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "เกิดข้อผิดพลาดในการสร้างรูปหน้าปก");
    }
    if (!data.imageBase64) {
      throw new Error("เซิร์ฟเวอร์ไม่ได้ส่งรูปหน้าปกกลับมา");
    }

    const mimeType = data.mimeType || "image/png";
    const binary = atob(data.imageBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: mimeType });
    const filename = data.filename || `${(data.cleanTitle || "cover").replace(/\s+/g, "-")}.png`;
    latestCoverBlob = blob;
    latestCoverFilename = filename;

    if (coverPreview._objectUrl) URL.revokeObjectURL(coverPreview._objectUrl);
    const objectUrl = URL.createObjectURL(blob);
    coverPreview._objectUrl = objectUrl;
    coverPreview.src = objectUrl;
    coverPreviewWrap.hidden = false;

    coverDownloadLink.href = objectUrl;
    coverDownloadLink.download = filename;

    const engineLabel = data.engine === "openai"
      ? "ใช้ OpenAI Images API (gpt-image-1)"
      : `ใช้เรนเดอร์ในเครื่อง (Sharp) — ฟอนต์: ${data.fontUsed || "Noto / Google Sans"}`;
    coverEngineHint.textContent = engineLabel;
    if (data.openaiError && data.engine === "local") {
      coverEngineHint.textContent += ` | OpenAI ไม่สำเร็จจึงใช้ fallback: ${data.openaiError}`;
    }

    suggestCoverForStep6(blob, filename);

    coverResult.textContent = "สร้างรูปหน้าปกสำเร็จแล้ว — ดูตัวอย่างด้านบน หรือไปขั้นตอนที่ 6 (ระบบใส่รูปนำหน้าให้อัตโนมัติแล้ว)";
  } catch (error) {
    coverResult.textContent = error.message;
    coverResult.className = "result error";
  } finally {
    setBusy(generateCoverButton, false, "เริ่มสร้างรูปหน้าปก");
  }
});

pullStep4VideoButton.addEventListener("click", () => {
  introResult.textContent = "";
  introResult.className = "result";
  if (!step4VideoBlob) {
    introVideoHint.textContent = "ยังไม่มีผลลัพธ์จากขั้นตอนที่ 4 — ทำขั้นตอนที่ 4 ให้เสร็จก่อน";
    return;
  }
  introVideoFile.value = "";
  step6VideoBlob = step4VideoBlob;
  step6VideoFilename = step4VideoFilename;
  updateIntroVideoHint();
});

introVideoFile.addEventListener("change", () => {
  clearStep6PulledVideo();
  updateIntroVideoHint();
});

prependIntroButton.addEventListener("click", async () => {
  errorText.textContent = "";
  introResult.textContent = "";
  introResult.className = "result";

  const image = introImageFile.files?.[0];
  const video = introVideoFile.files?.[0];

  if (!image) {
    introResult.textContent = latestCoverBlob
      ? "กรุณาเลือกรูปนำหน้าก่อน (หรือสร้างรูปในขั้นตอนที่ 5 อีกครั้ง)"
      : "กรุณาเลือกรูปนำหน้าก่อน";
    introResult.className = "result error";
    return;
  }
  if (!video && !step6VideoBlob) {
    introResult.textContent = "กรุณาดึง MP4 จากขั้นตอนที่ 4 หรืออัปโหลดไฟล์ MP4 เอง";
    introResult.className = "result error";
    return;
  }

  setBusy(prependIntroButton, true, "กำลังสร้าง MP4...");
  try {
    const form = new FormData();
    form.set("image", image);
    if (video) {
      form.set("video", video);
    } else {
      form.set("video", step6VideoBlob, step6VideoFilename || "subtitled-video.mp4");
    }

    const baseUrl = apiBaseUrl();
    const response = await fetch(`${baseUrl}/api/prepend-intro`, {
      method: "POST",
      body: form,
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error || "เกิดข้อผิดพลาดในการสร้าง MP4");
    }

    const blob = await response.blob();
    const baseName = (video?.name || step6VideoFilename || "video.mp4").replace(/\.mp4$/i, "");
    const filename = `intro-${baseName}.mp4`;
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(downloadUrl);

    introResult.textContent = "สร้าง MP4 สำเร็จและดาวน์โหลดแล้ว!";
  } catch (error) {
    introResult.textContent = error.message;
    introResult.className = "result error";
  } finally {
    setBusy(prependIntroButton, false, "สร้าง MP4 สุดท้าย");
  }
});

if (defaults.apiUrl) {
  loadServerDefaults().then(() => Promise.all([loadTasks(), loadCoverFonts()]));
} else {
  loadCoverFonts();
}
