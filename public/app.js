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
const lipsyncPromptInput = document.querySelector("#lipsyncPrompt");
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
const DEFAULT_INSTITUTE_TEXT = "สถาบันวิปัสสนาวิชาลัย\nวัดมเหยงคณ์";
const LEGACY_INSTITUTE_DEFAULTS = new Set([
  "สถาบันวิปัสสนาวิชชาลัย วัดมเหยงคณ์",
  "สถาบันวิปัสสนาวิชาลัย วัดมเหยงคณ์",
  "สถาบันวิปัสสนาวิชชาลัย\nวัดมเหยงคณ์",
]);

(function applyInstituteTextDefault() {
  if (!instituteText) return;
  const normalize = (value) => String(value || "").replace(/\r\n/g, "\n").replace(/^\s+|\s+$/g, "");
  const saved = localStorage.getItem("step4InstituteText");
  const savedNorm = saved == null ? "" : normalize(saved);
  if (savedNorm && !LEGACY_INSTITUTE_DEFAULTS.has(savedNorm) && savedNorm !== DEFAULT_INSTITUTE_TEXT) {
    instituteText.value = saved;
    return;
  }
  const current = normalize(instituteText.value);
  if (!current || LEGACY_INSTITUTE_DEFAULTS.has(current)) {
    instituteText.value = DEFAULT_INSTITUTE_TEXT;
  }
})();
const titleColor = document.querySelector("#titleColor");
const titleBgColor = document.querySelector("#titleBgColor");
const titleBgPreset = document.querySelector("#titleBgPreset");
const titleFont = document.querySelector("#titleFont");
const titleFontSize = document.querySelector("#titleFontSize");
const titleFontSizeValue = document.querySelector("#titleFontSizeValue");
const titleStyleWrap = document.querySelector("#titleStyleWrap");
const titleTransformWrap = document.querySelector("#titleTransformWrap");
const titleBarScaleValue = document.querySelector("#titleBarScaleValue");
const titleOffsetXValue = document.querySelector("#titleOffsetXValue");
const titleOffsetYValue = document.querySelector("#titleOffsetYValue");
const titleBarShrink = document.querySelector("#titleBarShrink");
const titleBarExpand = document.querySelector("#titleBarExpand");
const titleMoveLeft = document.querySelector("#titleMoveLeft");
const titleMoveRight = document.querySelector("#titleMoveRight");
const titleMoveUp = document.querySelector("#titleMoveUp");
const titleMoveDown = document.querySelector("#titleMoveDown");
const titleTransformReset = document.querySelector("#titleTransformReset");
const previewTitleButton = document.querySelector("#previewTitleButton");
const titlePreviewWrap = document.querySelector("#titlePreviewWrap");
const titlePreview = document.querySelector("#titlePreview");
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
const useStep5CoverButton = document.querySelector("#useStep5CoverButton");
const introCoverStatus = document.querySelector("#introCoverStatus");
const introImageMeta = document.querySelector("#introImageMeta");
const introImageThumb = document.querySelector("#introImageThumb");
const introImageName = document.querySelector("#introImageName");
const introImageSize = document.querySelector("#introImageSize");
const introVideoMeta = document.querySelector("#introVideoMeta");
const introVideoName = document.querySelector("#introVideoName");
const introStatusImage = document.querySelector("#introStatusImage");
const introStatusVideo = document.querySelector("#introStatusVideo");
const introStatusResult = document.querySelector("#introStatusResult");
const introDisableReason = document.querySelector("#introDisableReason");
const introDownloadButton = document.querySelector("#introDownloadButton");
const introVideoSourceStep4 = document.querySelector("#introVideoSourceStep4");
const introVideoSourceUpload = document.querySelector("#introVideoSourceUpload");
const introVideoSourceStep4Panel = document.querySelector("#introVideoSourceStep4Panel");
const introVideoSourceUploadPanel = document.querySelector("#introVideoSourceUploadPanel");
const coverTitle = document.querySelector("#coverTitle");
const coverFont = document.querySelector("#coverFont");
const coverFontSize = document.querySelector("#coverFontSize");
const coverLineSpacing = document.querySelector("#coverLineSpacing");
const coverOffsetX = document.querySelector("#coverOffsetX");
const coverOffsetY = document.querySelector("#coverOffsetY");
const coverFontSizeValue = document.querySelector("#coverFontSizeValue");
const coverLineSpacingValue = document.querySelector("#coverLineSpacingValue");
const coverOffsetXValue = document.querySelector("#coverOffsetXValue");
const coverOffsetYValue = document.querySelector("#coverOffsetYValue");
const coverFontSizeDec = document.querySelector("#coverFontSizeDec");
const coverFontSizeInc = document.querySelector("#coverFontSizeInc");
const coverLineSpacingDec = document.querySelector("#coverLineSpacingDec");
const coverLineSpacingInc = document.querySelector("#coverLineSpacingInc");
const coverMoveLeft = document.querySelector("#coverMoveLeft");
const coverMoveRight = document.querySelector("#coverMoveRight");
const coverMoveUp = document.querySelector("#coverMoveUp");
const coverMoveDown = document.querySelector("#coverMoveDown");
const coverPositionReset = document.querySelector("#coverPositionReset");
const coverPreviewStatus = document.querySelector("#coverPreviewStatus");
const coverPreviewEmpty = document.querySelector("#coverPreviewEmpty");
const pullCoverTitleButton = document.querySelector("#pullCoverTitleButton");
const generateCoverButton = document.querySelector("#generateCoverButton");
const coverPreviewWrap = document.querySelector("#coverPreviewWrap");
const coverPreview = document.querySelector("#coverPreview");
const coverPreviewVideo = document.querySelector("#coverPreviewVideo");
const coverLiveStage = document.querySelector("#coverLiveStage");
const coverLiveStageImage = document.querySelector("#coverLiveStageImage");
const coverLiveStageBadge = document.querySelector("#coverLiveStageBadge");
const coverDownloadLink = document.querySelector("#coverDownloadLink");
const coverVideoDownloadLink = document.querySelector("#coverVideoDownloadLink");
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
const scriptHistoryList = document.querySelector("#scriptHistoryList");
const scriptHistoryError = document.querySelector("#scriptHistoryError");
const refreshScriptHistoryButton = document.querySelector("#refreshScriptHistoryButton");

let selectedScriptBody = "";
let selectedScriptTitle = "";
let selectedTitleIndex = null;
let selectedScriptIndex = null;
let currentScriptHistoryId = "";
let latestScriptHistory = [];
let latestScriptTitles = [];
let latestScriptBodies = [];

function switchStudioView(viewName) {
  const isScripts = viewName === "scripts";
  tabLipsync?.classList.toggle("is-active", !isScripts);
  tabScripts?.classList.toggle("is-active", isScripts);
  tabLipsync?.setAttribute("aria-selected", String(!isScripts));
  tabScripts?.setAttribute("aria-selected", String(isScripts));
  document.querySelector(".appLayout")?.setAttribute("data-view", isScripts ? "scripts" : "lipsync");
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

function formatThaiDateTime(value) {
  const date = new Date(value || "");
  if (!Number.isFinite(date.getTime())) return String(value || "-");

  const weekdays = [
    "วันอาทิตย์",
    "วันจันทร์",
    "วันอังคาร",
    "วันพุธ",
    "วันพฤหัสบดี",
    "วันศุกร์",
    "วันเสาร์",
  ];
  const months = [
    "ม.ค.",
    "ก.พ.",
    "มี.ค.",
    "เม.ย.",
    "พ.ค.",
    "มิ.ย.",
    "ก.ค.",
    "ส.ค.",
    "ก.ย.",
    "ต.ค.",
    "พ.ย.",
    "ธ.ค.",
  ];
  const weekdayByEn = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Bangkok",
      weekday: "short",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  const weekday = weekdays[weekdayByEn[parts.weekday]] || "";
  const day = Number(parts.day);
  const month = months[Number(parts.month) - 1] || "";
  const beYear = String(Number(parts.year) + 543).slice(-2);
  const hour = parts.hour === "24" ? "00" : parts.hour;
  const minute = parts.minute;

  return `${weekday} ${day} ${month} ${beYear} เวลา ${hour}:${minute} น.`;
}

function previewText(value, max = 90) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "-";
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

async function persistScriptSelection(patch = {}) {
  if (!currentScriptHistoryId) return;
  try {
    await request(`/api/scripts/history/${encodeURIComponent(currentScriptHistoryId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  } catch {
    // Selection persistence is best-effort; generation history already exists.
  }
}

function renderScriptResults({
  titles = [],
  scripts = [],
  selectedTitleIndex: restoreTitleIndex = null,
  selectedScriptIndex: restoreScriptIndex = null,
} = {}) {
  scriptTitlesList.innerHTML = "";
  scriptBodiesList.innerHTML = "";
  selectedScriptBody = "";
  selectedScriptTitle = "";
  selectedTitleIndex = null;
  selectedScriptIndex = null;
  useScriptInLipsyncButton.disabled = true;
  latestScriptTitles = Array.isArray(titles) ? [...titles] : [];
  latestScriptBodies = Array.isArray(scripts)
    ? scripts.map((item, index) => {
      if (typeof item === "string") {
        return { style: `แบบที่ ${index + 1}`, body: item };
      }
      return {
        style: item?.style || `แบบที่ ${index + 1}`,
        body: item?.body || "",
      };
    })
    : [];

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

    const selectTitleCard = async () => {
      scriptTitlesList.querySelectorAll(".scriptCard").forEach((el) => el.classList.remove("is-selected"));
      card.classList.add("is-selected");
      selectedTitleIndex = index;
      selectedScriptTitle = title;
      await persistScriptSelection({ selectedTitleIndex: index });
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
    card.querySelector("[data-use-title]").addEventListener("click", async () => {
      await selectTitleCard();
      if (subtitleTitle) subtitleTitle.value = title;
      if (coverTitle) coverTitle.value = title;
      if (taskTitleInput) taskTitleInput.value = title.replace(/\n+/g, " ").trim();
      scriptGenStatus.textContent = `ใช้หัวข้อ ${index + 1} เป็นชื่อเรื่องแล้ว (ขั้นตอน 3–5)`;
      scriptGenStatus.className = "result";
    });
    scriptTitlesList.append(card);
  });

  latestScriptBodies.forEach((item, index) => {
    const body = item.body || "";
    const style = item.style || `แบบที่ ${index + 1}`;
    const card = document.createElement("div");
    card.className = "scriptCard";
    card.dataset.scriptIndex = String(index);
    card.innerHTML = `
      <div class="scriptCardHeader">
        <strong></strong>
        <div class="scriptCardActions">
          <button type="button" class="secondaryButton" data-select>เลือก</button>
          <button type="button" class="secondaryButton" data-copy>คัดลอก</button>
          <button type="button" class="secondaryButton" data-longer>ทำให้ยาวขึ้น</button>
          <button type="button" class="secondaryButton" data-shorter>ทำให้สั้นลง</button>
        </div>
      </div>
      <p class="scriptCardBody"></p>
    `;
    const styleEl = card.querySelector("strong");
    const bodyEl = card.querySelector(".scriptCardBody");
    const selectButton = card.querySelector("[data-select]");
    const copyButton = card.querySelector("[data-copy]");
    const longerButton = card.querySelector("[data-longer]");
    const shorterButton = card.querySelector("[data-shorter]");
    styleEl.textContent = style;
    bodyEl.textContent = body;

    const getCurrentBody = () => latestScriptBodies[index]?.body || bodyEl.textContent || "";
    const getCurrentStyle = () => latestScriptBodies[index]?.style || styleEl.textContent || style;

    const selectThisScript = async () => {
      const currentBody = getCurrentBody();
      selectedScriptBody = currentBody;
      selectedScriptIndex = index;
      scriptBodiesList.querySelectorAll(".scriptCard").forEach((el) => el.classList.remove("is-selected"));
      card.classList.add("is-selected");
      useScriptInLipsyncButton.disabled = !selectedScriptBody;
      await persistScriptSelection({ selectedScriptIndex: index });
    };

    copyButton.addEventListener("click", async () => {
      await copyText(getCurrentBody());
      scriptGenStatus.textContent = `คัดลอกสคริปต์ ${index + 1} แล้ว`;
      scriptGenStatus.className = "result";
    });
    selectButton.addEventListener("click", async () => {
      await selectThisScript();
      scriptGenStatus.textContent = `เลือกสคริปต์ ${index + 1} แล้ว — กดส่งไป Lipsync ได้`;
      scriptGenStatus.className = "result";
    });

    const adjustScript = async (direction) => {
      const currentBody = getCurrentBody();
      const currentStyle = getCurrentStyle();
      if (!currentBody) {
        scriptGenError.textContent = "ไม่มีข้อความสคริปต์ให้ปรับ";
        return;
      }

      const sourceText = scriptSourceText.value.trim();
      const busyLabel = direction === "longer" ? "กำลังยาวขึ้น..." : "กำลังสั้นลง...";
      const idleLonger = "ทำให้ยาวขึ้น";
      const idleShorter = "ทำให้สั้นลง";

      scriptGenError.textContent = "";
      card.classList.add("is-adjusting");
      longerButton.disabled = true;
      shorterButton.disabled = true;
      selectButton.disabled = true;
      copyButton.disabled = true;
      longerButton.textContent = direction === "longer" ? busyLabel : idleLonger;
      shorterButton.textContent = direction === "shorter" ? busyLabel : idleShorter;
      scriptGenStatus.textContent = direction === "longer"
        ? `กำลังทำให้สคริปต์ ${index + 1} ยาวขึ้น...`
        : `กำลังทำให้สคริปต์ ${index + 1} สั้นลง...`;
      scriptGenStatus.className = "result";

      try {
        const data = await request("/api/scripts/adjust", {
          method: "POST",
          body: JSON.stringify({
            text: sourceText,
            script: currentBody,
            direction,
            style: currentStyle,
            historyId: currentScriptHistoryId || undefined,
            scriptIndex: index,
          }),
        });

        const nextBody = String(data.body || "").trim();
        const nextStyle = String(data.style || currentStyle).trim() || currentStyle;
        if (!nextBody) throw new Error("ไม่ได้รับสคริปต์ที่ปรับแล้ว");

        latestScriptBodies[index] = { style: nextStyle, body: nextBody };
        styleEl.textContent = nextStyle;
        bodyEl.textContent = nextBody;

        if (selectedScriptIndex === index) {
          selectedScriptBody = nextBody;
          useScriptInLipsyncButton.disabled = !selectedScriptBody;
        }

        scriptGenStatus.textContent = direction === "longer"
          ? `ทำให้สคริปต์ ${index + 1} ยาวขึ้นแล้ว`
          : `ทำให้สคริปต์ ${index + 1} สั้นลงแล้ว`;
        scriptGenStatus.className = "result";
      } catch (error) {
        scriptGenError.textContent = error.message || "ปรับความยาวสคริปต์ไม่สำเร็จ";
        scriptGenStatus.textContent = "";
      } finally {
        card.classList.remove("is-adjusting");
        longerButton.disabled = false;
        shorterButton.disabled = false;
        selectButton.disabled = false;
        copyButton.disabled = false;
        longerButton.textContent = idleLonger;
        shorterButton.textContent = idleShorter;
      }
    };

    longerButton.addEventListener("click", () => adjustScript("longer"));
    shorterButton.addEventListener("click", () => adjustScript("shorter"));
    scriptBodiesList.append(card);
  });

  scriptTitlesWrap.hidden = titles.length === 0;
  scriptBodiesWrap.hidden = latestScriptBodies.length === 0;

  if (Number.isInteger(restoreTitleIndex) && restoreTitleIndex >= 0 && restoreTitleIndex < titles.length) {
    const titleCard = scriptTitlesList.children[restoreTitleIndex];
    if (titleCard) {
      titleCard.classList.add("is-selected");
      selectedTitleIndex = restoreTitleIndex;
      selectedScriptTitle = titles[restoreTitleIndex];
    }
  }
  if (Number.isInteger(restoreScriptIndex) && restoreScriptIndex >= 0 && restoreScriptIndex < latestScriptBodies.length) {
    const scriptCard = scriptBodiesList.children[restoreScriptIndex];
    const body = latestScriptBodies[restoreScriptIndex]?.body || "";
    if (scriptCard) {
      scriptCard.classList.add("is-selected");
      selectedScriptBody = body;
      selectedScriptIndex = restoreScriptIndex;
      useScriptInLipsyncButton.disabled = !selectedScriptBody;
    }
  }
}

function renderScriptHistory(entries) {
  latestScriptHistory = Array.isArray(entries) ? [...entries] : [];
  if (!scriptHistoryList) return;

  if (latestScriptHistory.length === 0) {
    scriptHistoryList.innerHTML = '<div class="empty">ยังไม่มีประวัติสคริปต์</div>';
    return;
  }

  scriptHistoryList.innerHTML = latestScriptHistory.map((entry) => {
    const titles = Array.isArray(entry.titles) ? entry.titles : [];
    const firstTitle = titles[0] || previewText(entry.sourceText, 60);
    return `
      <article class="historyItem scriptHistoryItem">
        <div class="historyMain">
          <div class="historyIdentity">
            <span class="pickSpacer"></span>
            <div>
              <span class="status draft">script</span>
              <h3>${escapeHtml(firstTitle)}</h3>
            </div>
          </div>
          <div class="historyActions">
            <div class="historyTime">${escapeHtml(formatThaiDateTime(entry.createdAt))}</div>
            <button class="reloadHistoryButton" data-script-history-id="${escapeHtml(entry.id)}" type="button">โหลดกลับ</button>
            <button class="deleteHistoryButton" data-script-history-id="${escapeHtml(entry.id)}" type="button">ลบ</button>
          </div>
        </div>
        <dl>
          <div>
            <dt>ข้อความต้นทาง</dt>
            <dd>${escapeHtml(previewText(entry.sourceText, 140))}</dd>
          </div>
          <div>
            <dt>หัวข้อ</dt>
            <dd>${escapeHtml(titles.slice(0, 4).map((title, index) => `${index + 1}. ${previewText(title, 40)}`).join(" · ") || "-")}</dd>
          </div>
        </dl>
      </article>
    `;
  }).join("");
}

async function loadScriptHistory() {
  if (!scriptHistoryList) return;
  if (scriptHistoryError) scriptHistoryError.textContent = "";
  if (!apiBaseUrl()) return;
  try {
    const payload = await request("/api/scripts/history");
    renderScriptHistory(payload.entries || []);
  } catch (error) {
    if (scriptHistoryError) scriptHistoryError.textContent = error.message;
  }
}

async function loadScriptHistoryIntoForm(entry) {
  scriptSourceText.value = String(entry.sourceText || "");
  currentScriptHistoryId = entry.id || "";
  renderScriptResults({
    titles: entry.titles || [],
    scripts: entry.scripts || [],
    selectedTitleIndex: entry.selectedTitleIndex,
    selectedScriptIndex: entry.selectedScriptIndex,
  });
  scriptGenStatus.textContent = `โหลดประวัติแล้ว · ${formatThaiDateTime(entry.createdAt)}`;
  scriptGenStatus.className = "result";
  scriptSourceText.scrollIntoView({ behavior: "smooth", block: "center" });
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
    currentScriptHistoryId = data.historyId || "";
    renderScriptResults(data);
    const modelLabel = data.model ? ` · ${data.model}` : "";
    const savedLabel = data.historyId ? " · บันทึกประวัติแล้ว" : "";
    scriptGenStatus.textContent = `สร้างสคริปต์สำเร็จ${modelLabel}${savedLabel}`;
    await loadScriptHistory();
  } catch (error) {
    scriptGenError.textContent = error.message || "สร้างสคริปต์ไม่สำเร็จ";
    scriptTitlesWrap.hidden = true;
    scriptBodiesWrap.hidden = true;
  } finally {
    setBusy(generateScriptsButton, false, "สร้างสคริปต์ 4 แบบ");
  }
});

useScriptInLipsyncButton?.addEventListener("click", () => {
  if (!selectedScriptBody) return;
  scriptText.value = selectedScriptBody;
  if (selectedScriptTitle && taskTitleInput && !taskTitleInput.value.trim()) {
    taskTitleInput.value = selectedScriptTitle.replace(/\n+/g, " ").trim();
  }
  switchStudioView("lipsync");
  scriptGenStatus.textContent = "ส่งสคริปต์ไปขั้นตอนที่ 1 แล้ว";
  scriptGenStatus.className = "result";
  scriptText.scrollIntoView({ behavior: "smooth", block: "center" });
});

refreshScriptHistoryButton?.addEventListener("click", () => {
  loadScriptHistory();
});

scriptHistoryList?.addEventListener("click", async (event) => {
  const reloadButton = event.target.closest(".reloadHistoryButton");
  if (reloadButton) {
    const id = reloadButton.dataset.scriptHistoryId;
    const entry = latestScriptHistory.find((item) => item.id === id);
    if (!entry) {
      if (scriptHistoryError) scriptHistoryError.textContent = "หาประวัติสคริปต์ไม่เจอ";
      return;
    }
    if (scriptHistoryError) scriptHistoryError.textContent = "";
    setBusy(reloadButton, true, "โหลดกลับ");
    try {
      const fresh = await request(`/api/scripts/history/${encodeURIComponent(id)}`);
      await loadScriptHistoryIntoForm(fresh);
    } catch (error) {
      if (scriptHistoryError) scriptHistoryError.textContent = error.message;
    } finally {
      setBusy(reloadButton, false, "โหลดกลับ");
    }
    return;
  }

  const deleteButton = event.target.closest(".deleteHistoryButton");
  if (!deleteButton) return;
  const id = deleteButton.dataset.scriptHistoryId;
  if (!id) return;
  if (scriptHistoryError) scriptHistoryError.textContent = "";
  setBusy(deleteButton, true, "ลบ");
  try {
    await request(`/api/scripts/history/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (currentScriptHistoryId === id) currentScriptHistoryId = "";
    await loadScriptHistory();
  } catch (error) {
    if (scriptHistoryError) scriptHistoryError.textContent = error.message;
    setBusy(deleteButton, false, "ลบ");
  }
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
  if (titleStyleWrap) titleStyleWrap.classList.toggle("is-disabled", !wantTitle);
  if (titleTransformWrap) titleTransformWrap.classList.toggle("is-disabled", !wantTitle);
  if (titleFieldWrap) titleFieldWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (titleColorWrap) titleColorWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (titleStyleWrap) titleStyleWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (titleTransformWrap) titleTransformWrap.style.opacity = wantTitle ? "1" : "0.45";
  if (instituteFieldWrap) instituteFieldWrap.style.opacity = wantInstituteText ? "1" : "0.45";
  if (subtitleStyleWrap) subtitleStyleWrap.style.opacity = wantSubtitle ? "1" : "0.45";
  if (subtitleHint) subtitleHint.style.opacity = wantSubtitle ? "1" : "0.45";
  if (zoomPercentWrap) zoomPercentWrap.style.opacity = wantZoom ? "1" : "0.45";
  if (zoomHint) zoomHint.style.opacity = wantZoom ? "1" : "0.45";
  subtitleTitle.disabled = !wantTitle;
  titleColor.disabled = !wantTitle;
  if (titleBgColor) titleBgColor.disabled = !wantTitle;
  if (titleBgPreset) titleBgPreset.disabled = !wantTitle;
  if (titleFont) titleFont.disabled = !wantTitle;
  if (titleFontSize) titleFontSize.disabled = !wantTitle;
  if (previewTitleButton) previewTitleButton.disabled = !wantTitle;
  for (const btn of [
    titleBarShrink,
    titleBarExpand,
    titleMoveLeft,
    titleMoveRight,
    titleMoveUp,
    titleMoveDown,
    titleTransformReset,
  ]) {
    if (btn) btn.disabled = !wantTitle;
  }
  instituteText.disabled = !wantInstituteText;
  subtitleColor.disabled = !wantSubtitle;
  subtitleSize.disabled = !wantSubtitle;
  subtitleFont.disabled = !wantSubtitle;
  zoomPercent.disabled = !wantZoom;
}

function syncTitleFontSizeLabel() {
  if (!titleFontSize || !titleFontSizeValue) return;
  titleFontSizeValue.textContent = String(titleFontSize.value);
}

function persistTitleFontSize() {
  if (!titleFontSize) return;
  localStorage.setItem("step4TitleFontSize", String(titleFontSize.value));
}

const DEFAULT_TITLE_BG_HEX = "#ecc436";
const TITLE_BG_PRESETS = new Set(["#ecc436", "#ffffff", "#f5e6c8", "#ffb46a", "#d4a017", "#1a1a1a"]);

function normalizeHexColor(value, fallback = DEFAULT_TITLE_BG_HEX) {
  const raw = String(value || "").trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(raw)) return raw;
  if (/^[0-9a-f]{6}$/.test(raw)) return `#${raw}`;
  return fallback;
}

function syncTitleBgPresetFromColor() {
  if (!titleBgColor || !titleBgPreset) return;
  const hex = normalizeHexColor(titleBgColor.value);
  titleBgColor.value = hex;
  titleBgPreset.value = TITLE_BG_PRESETS.has(hex) ? hex : "custom";
}

function persistTitleStylePrefs() {
  persistTitleFontSize();
  if (titleColor) localStorage.setItem("step4TitleColor", titleColor.value);
  if (titleBgColor) localStorage.setItem("step4TitleBgColor", normalizeHexColor(titleBgColor.value));
  if (titleFont) localStorage.setItem("step4TitleFontId", titleFont.value);
}

function appendTitleStyleFields(form) {
  form.set("titleColor", titleColor?.value || "&H00000000");
  form.set("titleFontSize", titleFontSize?.value || "34");
  form.set("titleBgColor", normalizeHexColor(titleBgColor?.value));
  form.set("titleFontId", titleFont?.value || "noto-sans-thai");
  appendTitleTransformFields(form);
}

(function restoreTitleFontSize() {
  if (!titleFontSize) return;
  const saved = parseInt(localStorage.getItem("step4TitleFontSize") || "", 10);
  if (Number.isFinite(saved) && saved >= 22 && saved <= 56) {
    titleFontSize.value = String(saved);
  }
  syncTitleFontSizeLabel();
})();

(function restoreTitleStylePrefs() {
  if (titleColor) {
    const savedColor = localStorage.getItem("step4TitleColor");
    if (savedColor && [...titleColor.options].some((option) => option.value === savedColor)) {
      titleColor.value = savedColor;
    }
  }
  if (titleBgColor) {
    const savedBg = localStorage.getItem("step4TitleBgColor");
    const hex = savedBg ? normalizeHexColor(savedBg, "") : "";
    if (hex) titleBgColor.value = hex;
    syncTitleBgPresetFromColor();
  }
  if (titleFont) {
    const savedFont = localStorage.getItem("step4TitleFontId");
    if (savedFont && [...titleFont.options].some((option) => option.value === savedFont)) {
      titleFont.value = savedFont;
    }
  }
})();

titleFontSize?.addEventListener("input", () => {
  syncTitleFontSizeLabel();
  persistTitleStylePrefs();
});
titleColor?.addEventListener("change", persistTitleStylePrefs);
titleFont?.addEventListener("change", () => {
  persistTitleStylePrefs();
  if (previewTitleButton && !previewTitleButton.disabled) previewTitleButton.click();
});
titleBgColor?.addEventListener("input", () => {
  syncTitleBgPresetFromColor();
  persistTitleStylePrefs();
});
titleBgPreset?.addEventListener("change", () => {
  if (!titleBgPreset || !titleBgColor) return;
  if (titleBgPreset.value !== "custom") {
    titleBgColor.value = normalizeHexColor(titleBgPreset.value);
  }
  persistTitleStylePrefs();
});

const TITLE_BAR_SCALE_MIN = 0.55;
const TITLE_BAR_SCALE_MAX = 1.08;
const TITLE_BAR_SCALE_STEP = 0.05;
const TITLE_OFFSET_X_MIN = -45;
const TITLE_OFFSET_X_MAX = 45;
const TITLE_OFFSET_Y_MIN = -15;
const TITLE_OFFSET_Y_MAX = 55;
const TITLE_OFFSET_STEP = 2;

const titleTransformState = {
  barScale: 1,
  offsetX: 0,
  offsetY: 0,
};

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundToStep(value, step) {
  return Math.round(value / step) * step;
}

function formatTitleBarScale(scale) {
  return `${Math.round(scale * 100)}%`;
}

function formatTitleOffset(value) {
  const n = Math.round(value * 10) / 10;
  return n > 0 ? `+${n}` : String(n);
}

function syncTitleTransformLabels() {
  if (titleBarScaleValue) titleBarScaleValue.textContent = formatTitleBarScale(titleTransformState.barScale);
  if (titleOffsetXValue) titleOffsetXValue.textContent = formatTitleOffset(titleTransformState.offsetX);
  if (titleOffsetYValue) titleOffsetYValue.textContent = formatTitleOffset(titleTransformState.offsetY);
}

function persistTitleTransform() {
  localStorage.setItem("step4TitleBarScale", String(titleTransformState.barScale));
  localStorage.setItem("step4TitleOffsetX", String(titleTransformState.offsetX));
  localStorage.setItem("step4TitleOffsetY", String(titleTransformState.offsetY));
}

function appendTitleTransformFields(form) {
  form.set("titleBarScale", String(titleTransformState.barScale));
  form.set("titleOffsetX", String(titleTransformState.offsetX));
  form.set("titleOffsetY", String(titleTransformState.offsetY));
}

function setTitleBarScale(next) {
  titleTransformState.barScale = clampNumber(
    Math.round(roundToStep(next, TITLE_BAR_SCALE_STEP) * 100) / 100,
    TITLE_BAR_SCALE_MIN,
    TITLE_BAR_SCALE_MAX
  );
  syncTitleTransformLabels();
  persistTitleTransform();
}

function setTitleOffsetX(next) {
  titleTransformState.offsetX = clampNumber(roundToStep(next, TITLE_OFFSET_STEP), TITLE_OFFSET_X_MIN, TITLE_OFFSET_X_MAX);
  syncTitleTransformLabels();
  persistTitleTransform();
}

function setTitleOffsetY(next) {
  titleTransformState.offsetY = clampNumber(roundToStep(next, TITLE_OFFSET_STEP), TITLE_OFFSET_Y_MIN, TITLE_OFFSET_Y_MAX);
  syncTitleTransformLabels();
  persistTitleTransform();
}

function resetTitleTransform() {
  titleTransformState.barScale = 1;
  titleTransformState.offsetX = 0;
  titleTransformState.offsetY = 0;
  syncTitleTransformLabels();
  persistTitleTransform();
}

(function restoreTitleTransform() {
  const savedScale = parseFloat(localStorage.getItem("step4TitleBarScale") || "");
  const savedX = parseFloat(localStorage.getItem("step4TitleOffsetX") || "");
  const savedY = parseFloat(localStorage.getItem("step4TitleOffsetY") || "");
  if (Number.isFinite(savedScale)) {
    titleTransformState.barScale = clampNumber(savedScale, TITLE_BAR_SCALE_MIN, TITLE_BAR_SCALE_MAX);
  }
  if (Number.isFinite(savedX)) {
    titleTransformState.offsetX = clampNumber(savedX, TITLE_OFFSET_X_MIN, TITLE_OFFSET_X_MAX);
  }
  if (Number.isFinite(savedY)) {
    titleTransformState.offsetY = clampNumber(savedY, TITLE_OFFSET_Y_MIN, TITLE_OFFSET_Y_MAX);
  }
  syncTitleTransformLabels();
})();

titleBarShrink?.addEventListener("click", () => {
  setTitleBarScale(titleTransformState.barScale - TITLE_BAR_SCALE_STEP);
});
titleBarExpand?.addEventListener("click", () => {
  setTitleBarScale(titleTransformState.barScale + TITLE_BAR_SCALE_STEP);
});
titleMoveLeft?.addEventListener("click", () => {
  setTitleOffsetX(titleTransformState.offsetX - TITLE_OFFSET_STEP);
});
titleMoveRight?.addEventListener("click", () => {
  setTitleOffsetX(titleTransformState.offsetX + TITLE_OFFSET_STEP);
});
titleMoveUp?.addEventListener("click", () => {
  setTitleOffsetY(titleTransformState.offsetY - TITLE_OFFSET_STEP);
});
titleMoveDown?.addEventListener("click", () => {
  setTitleOffsetY(titleTransformState.offsetY + TITLE_OFFSET_STEP);
});
titleTransformReset?.addEventListener("click", () => {
  resetTitleTransform();
});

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

function hasStep4VideoFile() {
  return Boolean(subtitleVideoFile?.files?.[0]);
}

function syncStep4StartButtonPulse({ forceOff = false } = {}) {
  if (!burnSubtitleButton) return;
  burnSubtitleButton.classList.toggle("is-readyPulse", !forceOff && hasStep4VideoFile());
}

function setBlinking(el, on) {
  el?.classList.toggle("is-blinking", Boolean(on));
}

function setPullCoverTitleBlinking(on) {
  setBlinking(pullCoverTitleButton, on);
}

function setGenerateCoverBlinking(on) {
  setBlinking(generateCoverButton, on);
}

function setPullStep4VideoBlinking(on) {
  setBlinking(pullStep4VideoButton, on);
}

function setPreviewTitleBlinking(on) {
  setBlinking(previewTitleButton, on);
}

function blinkPullStep4VideoIfImageReady() {
  if (introImageFile?.files?.[0]) setPullStep4VideoBlinking(true);
}

function fillTitleFromSelectedVideo() {
  const file = subtitleVideoFile.files?.[0];
  if (!file) return;
  const derived = titleFromVideoFilename(file.name);
  if (!derived) return;
  subtitleTitle.value = derived;
  syncCoverTitleFromStep4({ force: false });
}

function onStep4VideoFileChange() {
  fillTitleFromSelectedVideo();
  syncStep4StartButtonPulse();
  setPreviewTitleBlinking(hasStep4VideoFile());
}

subtitleVideoFile.addEventListener("change", onStep4VideoFileChange);
subtitleVideoFile.addEventListener("input", onStep4VideoFileChange);

const step4VideoFilesDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files");
if (subtitleVideoFile && step4VideoFilesDescriptor?.get && step4VideoFilesDescriptor?.set) {
  Object.defineProperty(subtitleVideoFile, "files", {
    configurable: true,
    get() {
      return step4VideoFilesDescriptor.get.call(this);
    },
    set(value) {
      step4VideoFilesDescriptor.set.call(this, value);
      syncStep4StartButtonPulse();
      setPreviewTitleBlinking(hasStep4VideoFile());
    },
  });
}

syncStep4StartButtonPulse();

previewTitleButton?.addEventListener("click", async () => {
  setPreviewTitleBlinking(false);
  errorText.textContent = "";
  subtitleResult.textContent = "";
  subtitleResult.className = "result";

  const titleText = subtitleTitle.value.replace(/^\s+|\s+$/g, "");
  if (!titleText) {
    subtitleResult.textContent = "กรุณากรอกชื่อเรื่องก่อนพรีวิว";
    subtitleResult.className = "result error";
    return;
  }

  setBusy(previewTitleButton, true, "กำลังพรีวิว...");
  try {
    const form = new FormData();
    form.set("title", titleText);
    appendTitleStyleFields(form);
    const videoFile = subtitleVideoFile.files?.[0];
    if (videoFile) {
      form.set("video", videoFile);
    }

    const response = await fetch(`${apiBaseUrl()}/api/preview-title`, {
      method: "POST",
      body: form,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "พรีวิวชื่อเรื่องไม่สำเร็จ");
    }

    const blob = await response.blob();
    if (titlePreview?._objectUrl) URL.revokeObjectURL(titlePreview._objectUrl);
    const objectUrl = URL.createObjectURL(blob);
    if (titlePreview) {
      titlePreview._objectUrl = objectUrl;
      titlePreview.src = objectUrl;
    }
    if (titlePreviewWrap) titlePreviewWrap.hidden = false;

    const usedVideo = Boolean(videoFile);
    subtitleResult.textContent = usedVideo
      ? "พรีวิวชื่อเรื่องบนเฟรมจากวิดีโอขั้นตอนที่ 4 แล้ว — ปรับขนาด/ตำแหน่งได้แล้วกดพรีวิวซ้ำ หรือเริ่มเบิร์น"
      : "พรีวิวบนเฟรมตัวอย่าง (ยังไม่ได้อัปโหลดวิดีโอ) — อัปโหลด MP4 แล้วพรีวิวอีกครั้งจะตรงกับคลิปจริง";
    subtitleResult.className = "result";
  } catch (error) {
    subtitleResult.textContent = error.message;
    subtitleResult.className = "result error";
  } finally {
    setBusy(previewTitleButton, false, "พรีวิวชื่อเรื่อง");
  }
});

let generatedAudioBlob = null;
let generatedAudioDuration = null;
let step4VideoBlob = null;
let step4VideoFilename = "";
let step6VideoBlob = null;
let step6VideoFilename = "";
let latestCoverBlob = null;
let latestCoverFilename = "";
let step6IntroBusy = false;
let step6ResultObjectUrl = "";
let latestTasks = [];
let currentDraftTaskId = "";
let audioObjectUrl = "";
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
  if (normalized === "draft") return "status draft";
  return "status pending";
}

function isDownloadable(task) {
  return Boolean(task?.downloadUrl);
}

function isActiveTask(task) {
  const status = String(task.status || "").toLowerCase();
  return !isDownloadable(task)
    && status !== "draft"
    && status !== "failed"
    && status !== "expired"
    && status !== "hidden";
}

function humanizeTaskMessage(raw) {
  const text = String(raw || "").trim();
  if (!text) return "";
  const jsonMatch = text.match(/\{[\s\S]*\}$/);
  if (jsonMatch) {
    try {
      const payload = JSON.parse(jsonMatch[0]);
      const code = payload?.code;
      const msg = String(payload?.msg || payload?.message || "").trim();
      const lower = msg.toLowerCase();
      if (
        code === 812
        || /insufficient\s+(corporate\s+)?funds|please top up|not enough (credit|balance|fund)/i.test(lower)
      ) {
        return "เครดิต RunningHub ไม่พอ — กรุณาเติมเงินที่บัญชีบริษัท แล้วกดโหลดกลับและส่งใหม่";
      }
      if (msg) {
        return `RunningHub ส่งงานไม่สำเร็จ: ${msg}${code != null && code !== 0 ? ` (รหัส ${code})` : ""}`;
      }
    } catch {
      // fall through
    }
  }
  if (/insufficient\s+(corporate\s+)?funds|please top up/i.test(text)) {
    return "เครดิต RunningHub ไม่พอ — กรุณาเติมเงินที่บัญชีบริษัท แล้วกดโหลดกลับและส่งใหม่";
  }
  return text;
}

function failureMessage(task) {
  const status = String(task?.status || "").toLowerCase();
  if (status !== "failed" && status !== "error") return "";
  const humanized = humanizeTaskMessage(task?.message);
  if (humanized && humanized !== String(task?.title || "").trim()) return humanized;
  return "งานล้มเหลว — ลองส่งใหม่หรือลบรายการ";
}

function localFileHint(task) {
  if (isDownloadable(task)) return "";
  const status = String(task.status || "").toLowerCase();
  if (status === "expired") return "ไม่มีไฟล์ในเครื่อง (งานหมดอายุบน RunningHub)";
  if (status === "draft") return "แบบร่าง — กดโหลดกลับเพื่อใช้ใหม่";
  if (status === "failed" || status === "error") return failureMessage(task);
  if (status === "running" || status === "processing") {
    return "RunningHub กำลังทำคลิป (ประมาณ 30–60 นาที) · กด「เช็กตอนนี้」เพื่ออัปเดต";
  }
  if (status === "pending" || status === "queued") {
    return "รอ RunningHub รับงาน · กด「เช็กตอนนี้」เพื่ออัปเดต";
  }
  return "รอไฟล์เสร็จ · กด「เช็กตอนนี้」เพื่ออัปเดต";
}

function isReloadable(task) {
  return Boolean(String(task?.script || "").trim() || String(task?.title || "").trim() || task?.audioUrl || task?.hasAudio);
}

function setAudioFromBlob(blob, hint) {
  if (audioObjectUrl) {
    URL.revokeObjectURL(audioObjectUrl);
    audioObjectUrl = "";
  }
  generatedAudioBlob = blob || null;
  generatedAudioDuration = null;
  if (!blob) {
    audioPlayer.removeAttribute("src");
    audioPlayer.load();
    audioHint.textContent = hint || "ยังไม่มีไฟล์เสียง";
    return;
  }
  audioObjectUrl = URL.createObjectURL(blob);
  audioPlayer.src = audioObjectUrl;
  audioHint.textContent = hint || "มีไฟล์เสียงแล้ว";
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
    const err = new Error(payload.error || `Request failed (${response.status}).`);
    if (payload.draftTaskId) err.draftTaskId = payload.draftTaskId;
    throw err;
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
  const active = visibleTasks.filter((task) => isActiveTask(task)).length;
  activeCount.textContent = active;
  downloadedCount.textContent = downloadableTasks.length;
  selectAllCheckbox.disabled = visibleTasks.length === 0;
  selectAllCheckbox.checked = visibleTasks.length > 0 && visibleTasks.every((task) => selectedTaskIds.has(task.taskId));
  downloadSelectedButton.disabled = !downloadableTasks.some((task) => selectedTaskIds.has(task.taskId));
  downloadAllButton.disabled = downloadableTasks.length === 0;

  if (visibleTasks.length === 0) {
    historyList.innerHTML = '<div class="empty">ยังไม่มีประวัติการทำงาน</div>';
    return;
  }

  historyList.innerHTML = visibleTasks.map((task) => {
    const failText = failureMessage(task);
    return `
    <article class="historyItem">
      <div class="historyMain">
        <div class="historyIdentity">
          <label class="pickBox"><input class="taskPick" type="checkbox" data-task-id="${escapeHtml(task.taskId)}" ${selectedTaskIds.has(task.taskId) ? "checked" : ""} /><span></span></label>
          <div>
          <span class="${statusClass(task.status)}">${escapeHtml(task.status || "pending")}</span>
          <h3>${escapeHtml(task.title || task.fileName || "RunningHub task")}</h3>
          ${failText ? `<p class="historyError">${escapeHtml(failText)}</p>` : ""}
          </div>
        </div>
        <div class="historyActions">
          <div class="historyTime">${escapeHtml(formatThaiDateTime(task.updatedAt))}</div>
          ${isReloadable(task) ? `<button class="reloadHistoryButton" data-task-id="${escapeHtml(task.taskId)}" type="button">โหลดกลับ</button>` : ""}
          <button class="downloadHistoryButton" data-download-url="${escapeHtml(task.downloadUrl || "")}" data-file-name="${escapeHtml(task.finalName || task.fileName || "video.mp4")}" type="button" ${isDownloadable(task) ? "" : "disabled"}>ดาวน์โหลด</button>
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
          <dt>สคริปต์ / เสียง</dt>
          <dd>${task.hasScript || String(task.script || "").trim() ? "มีสคริปต์" : "ไม่มีสคริปต์"}${task.hasAudio || task.audioUrl ? " · มีเสียง" : " · ไม่มีเสียง"}</dd>
        </div>
        <div>
          <dt>ไฟล์ในเครื่อง</dt>
          <dd class="urlCell">${isDownloadable(task) ? `<a href="${escapeHtml(task.downloadUrl)}" data-download-url="${escapeHtml(task.downloadUrl)}" data-file-name="${escapeHtml(task.finalName || task.fileName || "video.mp4")}" class="downloadLink">ดาวน์โหลดไฟล์</a>` : escapeHtml(localFileHint(task))}</dd>
        </div>
      </dl>
    </article>
  `;
  }).join("");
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
  setAudioFromBlob(null, "ยังไม่มีไฟล์เสียง");
  imageFile.value = "";
  taskTitleInput.value = "";
  if (lipsyncPromptInput) lipsyncPromptInput.value = "";
  currentDraftTaskId = "";
  updateLipsyncReady();
}

async function loadTaskIntoForm(task) {
  const script = String(task.script || "").trim();
  const title = String(task.title || "").trim();
  const voiceId = String(task.voiceId || "").trim();

  if (script) scriptText.value = script;
  if (title) {
    taskTitleInput.value = title;
    if (subtitleTitle && !subtitleTitle.value.trim()) subtitleTitle.value = title;
    if (coverTitle && !coverTitle.value.trim()) coverTitle.value = title;
  }
  if (voiceId) voiceInput.value = voiceId;

  const taskId = String(task.taskId || task.id || "").trim();
  currentDraftTaskId = taskId.startsWith("draft-") ? taskId : "";

  const audioUrl = task.audioUrl || (task.hasAudio && taskId ? `/api/tasks/${encodeURIComponent(taskId)}/audio` : "");
  if (audioUrl) {
    const response = await fetch(absoluteDownloadUrl(audioUrl));
    if (!response.ok) {
      throw new Error("โหลดไฟล์เสียงจากประวัติไม่สำเร็จ");
    }
    const blob = await response.blob();
    setAudioFromBlob(blob, "โหลดเสียงจากประวัติแล้ว พร้อมส่ง RunningHub ใหม่ได้");
  } else {
    setAudioFromBlob(null, script
      ? "มีสคริปต์แล้ว แต่ยังไม่มีไฟล์เสียงในประวัติ — กดสร้างเสียงใหม่"
      : "ยังไม่มีไฟล์เสียง");
  }

  updateLipsyncReady();
  switchStudioView("lipsync");
  scriptText.scrollIntoView({ behavior: "smooth", block: "center" });
  taskResult.textContent = script
    ? `โหลดกลับแล้ว: ${title || taskId}`
    : `โหลดชื่องานแล้ว (งานเก่าไม่มีสคริปต์เก็บไว้): ${title || taskId}`;
}

async function loadTasks({ syncActive = true } = {}) {
  errorText.textContent = "";
  setBusy(refreshButton, true, "↻");
  try {
    const payload = await request("/api/tasks");
    const tasks = payload.sheetTasks || [];
    renderRows(tasks);

    if (syncActive && tasks.some((task) => isActiveTask(task))) {
      try {
        await request("/api/sync", { method: "POST" });
        const refreshed = await request("/api/tasks");
        renderRows(refreshed.sheetTasks || []);
      } catch {
        // sync is optional when scheduler secret is missing or wrong
      }
    }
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
    const url = String(downloadButton.dataset.downloadUrl || "");
    if (!url) {
      errorText.textContent = "ยังไม่มีไฟล์สำหรับดาวน์โหลด";
      return;
    }
    triggerDownload(url, downloadButton.dataset.fileName);
    return;
  }

  const downloadLink = event.target.closest(".downloadLink");
  if (downloadLink) {
    event.preventDefault();
    triggerDownload(downloadLink.dataset.downloadUrl, downloadLink.dataset.fileName);
    return;
  }

  const reloadButton = event.target.closest(".reloadHistoryButton");
  if (reloadButton) {
    const taskId = reloadButton.dataset.taskId;
    const task = latestTasks.find((entry) => entry.taskId === taskId || entry.id === taskId);
    if (!task) {
      errorText.textContent = "หาประวัติงานนี้ไม่เจอ";
      return;
    }
    errorText.textContent = "";
    setBusy(reloadButton, true, "โหลดกลับ");
    try {
      await loadTaskIntoForm(task);
    } catch (error) {
      errorText.textContent = error.message;
    } finally {
      setBusy(reloadButton, false, "โหลดกลับ");
    }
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
  const visible = latestTasks.filter((task) => String(task.status || "").toLowerCase() !== "hidden");
  selectedTaskIds.clear();
  if (selectAllCheckbox.checked) visible.forEach((task) => selectedTaskIds.add(task.taskId));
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
        title: taskTitleInput.value.trim(),
        draftTaskId: currentDraftTaskId || undefined,
      }),
    });
    if (payload.draftTaskId) currentDraftTaskId = payload.draftTaskId;
    setAudioFromBlob(
      base64ToBlob(payload.audioBase64, payload.mimeType || "audio/mpeg"),
      "สร้างเสียงเรียบร้อย กด play เพื่อตรวจฟังก่อนส่ง (บันทึกในประวัติแล้ว)"
    );
    updateLipsyncReady();
    await loadTasks();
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
    form.set("script", scriptText.value.trim());
    form.set("voiceId", voiceInput.value.trim());
    form.set("frames", String(frames));
    form.set("longestSide", String(longestSideInput?.value || "1080"));
    const lipsyncPrompt = lipsyncPromptInput?.value?.trim() || "";
    if (lipsyncPrompt) form.set("prompt", lipsyncPrompt);
    if (currentDraftTaskId) form.set("draftTaskId", currentDraftTaskId);

    const payload = await request("/api/lipsync", {
      method: "POST",
      body: form,
    });
    taskResult.textContent = `taskId: ${payload.taskId}`;
    currentDraftTaskId = "";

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
    if (error.draftTaskId) currentDraftTaskId = error.draftTaskId;
    await loadTasks().catch(() => {});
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
  if (hasStep4VideoFile()) syncStep4StartButtonPulse({ forceOff: true });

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
  const zoomPercentSafe = Number.isFinite(zoomPercentVal) ? Math.min(300, Math.max(100, zoomPercentVal)) : 150;
  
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
  
  setPullCoverTitleBlinking(true);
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
    // Always send both fields (do not rely on enabled inputs) so the server can apply static zoom.
    form.set("includeZoom", wantZoom ? "1" : "0");
    form.set("zoomPercent", String(wantZoom ? zoomPercentSafe : 100));
    appendTitleStyleFields(form);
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
    
    const zoomAppliedHeader = response.headers.get("X-Burn-Zoom");
    const zoomApplied =
      zoomAppliedHeader && zoomAppliedHeader !== "off"
        ? Number(zoomAppliedHeader)
        : wantZoom && zoomPercentSafe > 100
          ? zoomPercentSafe
          : 0;

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);

    // Clean title only — no "subtitled-" prefix (Step 6 reuses this name as fallback).
    const step4Title = (subtitleTitle?.value || "")
      .replace(/[\r\n\t]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      || titleFromVideoFilename(videoFile.name)
      || "video";
    const filename = `${step4Title.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim() || "video"}.mp4`;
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

    const zoomNote = zoomApplied > 100
      ? ` (ซูมพื้นหลัง ${zoomApplied}% ทั้งคลิป)`
      : wantZoom
        ? " (เปิดซูมไว้แต่ระดับต้องมากกว่า 100%)"
        : "";
    subtitleResult.textContent =
      `ใส่ชื่อเรื่อง / ซับไตเติลสำเร็จและดาวน์โหลดแล้ว${zoomNote}! ไปขั้นตอนที่ 5 สร้างรูปหน้าปก แล้วไปขั้นตอนที่ 6 แปะรูปนำหน้าคลิปได้เลย`;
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

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function setStep6Status(el, text, state = "idle") {
  if (!el) return;
  el.textContent = text;
  el.dataset.state = state;
}

function syncIntroVideoSourcePanels() {
  const useUpload = Boolean(introVideoSourceUpload?.checked);
  if (introVideoSourceStep4Panel) introVideoSourceStep4Panel.hidden = useUpload;
  if (introVideoSourceUploadPanel) introVideoSourceUploadPanel.hidden = !useUpload;
}

function syncIntroCoverAvailability() {
  const ready = Boolean(latestCoverBlob);
  if (introCoverStatus) {
    introCoverStatus.textContent = ready
      ? `มีรูปหน้าปกจากขั้นตอนที่ 5 พร้อมใช้${latestCoverFilename ? ` (${latestCoverFilename})` : ""}`
      : "ยังไม่มีรูปหน้าปกจากขั้นตอนที่ 5";
    introCoverStatus.dataset.state = ready ? "ready" : "idle";
  }
  if (useStep5CoverButton) useStep5CoverButton.disabled = !ready;
}

function syncIntroImageMeta() {
  const file = introImageFile?.files?.[0];
  if (!file) {
    if (introImageMeta) introImageMeta.hidden = true;
    if (introImageThumb) {
      if (introImageThumb._objectUrl) {
        URL.revokeObjectURL(introImageThumb._objectUrl);
        introImageThumb._objectUrl = "";
      }
      introImageThumb.removeAttribute("src");
      introImageThumb.hidden = true;
    }
    if (introImageName) introImageName.textContent = "";
    if (introImageSize) introImageSize.textContent = "";
    return;
  }

  if (introImageName) introImageName.textContent = file.name;
  if (introImageSize) introImageSize.textContent = formatFileSize(file.size);
  if (introImageMeta) introImageMeta.hidden = false;

  if (introImageThumb) {
    if (file.type.startsWith("image/")) {
      if (introImageThumb._objectUrl) URL.revokeObjectURL(introImageThumb._objectUrl);
      const url = URL.createObjectURL(file);
      introImageThumb._objectUrl = url;
      introImageThumb.src = url;
      introImageThumb.hidden = false;
    } else {
      if (introImageThumb._objectUrl) {
        URL.revokeObjectURL(introImageThumb._objectUrl);
        introImageThumb._objectUrl = "";
      }
      introImageThumb.removeAttribute("src");
      introImageThumb.hidden = true;
    }
  }
}

function syncIntroVideoMeta() {
  const uploaded = introVideoFile?.files?.[0];
  const name = uploaded?.name || (step6VideoBlob ? (step6VideoFilename || "video.mp4") : "");
  if (!name) {
    if (introVideoMeta) introVideoMeta.hidden = true;
    if (introVideoName) introVideoName.textContent = "";
    return;
  }
  if (introVideoName) introVideoName.textContent = name;
  if (introVideoMeta) introVideoMeta.hidden = false;
}

function syncStep6Ui({ resultState } = {}) {
  const hasImage = Boolean(introImageFile?.files?.[0]);
  const hasVideo = Boolean(introVideoFile?.files?.[0] || step6VideoBlob);

  syncIntroCoverAvailability();
  syncIntroImageMeta();
  syncIntroVideoMeta();
  syncIntroVideoSourcePanels();

  if (hasImage) setStep6Status(introStatusImage, "พร้อมใช้", "ready");
  else setStep6Status(introStatusImage, "ยังไม่ได้เลือกไฟล์", "idle");

  if (hasVideo) setStep6Status(introStatusVideo, "พร้อมใช้", "ready");
  else setStep6Status(introStatusVideo, "ยังไม่ได้เลือกไฟล์", "idle");

  if (resultState === "loading") {
    setStep6Status(introStatusResult, "กำลังสร้าง MP4", "loading");
  } else if (resultState === "success") {
    setStep6Status(introStatusResult, "สร้างสำเร็จ", "success");
  } else if (resultState === "error") {
    setStep6Status(introStatusResult, "สร้างไม่สำเร็จ", "error");
  } else if (introStatusResult?.dataset.state === "loading" && !step6IntroBusy) {
    setStep6Status(introStatusResult, "ยังไม่ได้เลือกไฟล์", "idle");
  }

  if (step6IntroBusy) {
    if (introDisableReason) introDisableReason.hidden = true;
  } else if (prependIntroButton) {
    const canGenerate = hasImage && hasVideo;
    prependIntroButton.disabled = !canGenerate;
    if (introDisableReason) {
      if (canGenerate) {
        introDisableReason.hidden = true;
        introDisableReason.textContent = "";
      } else {
        introDisableReason.hidden = false;
        if (!hasImage && !hasVideo) {
          introDisableReason.textContent = "ยังสร้างไม่ได้ เพราะยังไม่มีรูปนำหน้าและวิดีโอหลัก";
        } else if (!hasImage) {
          introDisableReason.textContent = "ยังสร้างไม่ได้ เพราะยังไม่มีรูปนำหน้า";
        } else {
          introDisableReason.textContent = "ยังสร้างไม่ได้ เพราะยังไม่มีวิดีโอหลัก";
        }
      }
    }
  }
}

function updateIntroVideoHint() {
  const pickedFile = introVideoFile.files?.[0];
  if (pickedFile) {
    introVideoHint.textContent = `ใช้ไฟล์ที่อัปโหลด: ${pickedFile.name}`;
    syncStep6Ui();
    return;
  }
  if (step6VideoBlob) {
    introVideoHint.textContent = `ใช้วิดีโอจากขั้นตอนที่ 4 แล้ว: ${step6VideoFilename || "video.mp4"}`;
    syncStep6Ui();
    return;
  }
  const step4Ready = step4VideoBlob ? " (ขั้นตอนที่ 4 พร้อมแล้ว — กดปุ่มด้านบนเพื่อใช้)" : "";
  introVideoHint.textContent = `ยังไม่ได้เลือกวิดีโอหลัก — กดปุ่มใช้วิดีโอจากขั้นตอนที่ 4 หรืออัปโหลด MP4${step4Ready}`;
  syncStep6Ui();
}

function suggestCoverForStep6(blob, filename) {
  if (!introImageFile || !blob) return;
  try {
    const file = new File([blob], filename || "cover.png", { type: blob.type || "image/png" });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    introImageFile.files = transfer.files;
    syncStep6Ui();
    blinkPullStep4VideoIfImageReady();
  } catch (error) {
    console.warn("Could not auto-fill Step 6 intro image:", error);
  }
}

const COVER_FONT_SIZE_DEFAULT = 48;
const COVER_FONT_SIZE_MIN = 20;
const COVER_FONT_SIZE_MAX = 72;
const COVER_FONT_SIZE_STEP = 1;
const COVER_LINE_SPACING_DEFAULT = 1.35;
const COVER_LINE_SPACING_MIN = 0.8;
const COVER_LINE_SPACING_MAX = 2.5;
const COVER_LINE_SPACING_STEP = 0.05;
const COVER_OFFSET_X_DEFAULT = -10;
const COVER_OFFSET_Y_DEFAULT = 14;
const COVER_OFFSET_MIN = -200;
const COVER_OFFSET_MAX = 200;
const COVER_OFFSET_STEP = 2;

function clearCoverPreviewVideo() {
  if (!coverPreviewVideo) return;
  coverPreviewVideo.pause();
  if (coverPreviewVideo._objectUrl) {
    URL.revokeObjectURL(coverPreviewVideo._objectUrl);
    coverPreviewVideo._objectUrl = "";
  }
  coverPreviewVideo.removeAttribute("src");
  coverPreviewVideo.hidden = true;
  coverPreviewVideo.load();
  coverPreviewWrap?.classList.remove("has-video");
  if (coverVideoDownloadLink) {
    coverVideoDownloadLink.hidden = true;
    coverVideoDownloadLink.removeAttribute("href");
  }
}

function showCoverPreviewVideo(blob, filename) {
  if (!coverPreviewVideo || !blob) return;
  if (coverPreviewVideo._objectUrl) URL.revokeObjectURL(coverPreviewVideo._objectUrl);
  const objectUrl = URL.createObjectURL(blob);
  coverPreviewVideo._objectUrl = objectUrl;
  coverPreviewVideo.src = objectUrl;
  coverPreviewVideo.hidden = false;
  coverPreviewWrap?.classList.add("has-video");
  coverPreviewVideo.play().catch(() => {});
  if (coverVideoDownloadLink) {
    coverVideoDownloadLink.href = objectUrl;
    coverVideoDownloadLink.download = filename || "cover-sparkle.mp4";
    coverVideoDownloadLink.hidden = false;
  }
}

function setCoverPreviewStatus(state, label) {
  if (!coverPreviewStatus) return;
  coverPreviewStatus.dataset.state = state || "idle";
  coverPreviewStatus.textContent = label;
}

const COVER_TEMPLATE_LABELS = {
  "1": "แม่แบบ 1 — สวนเขียว",
  "2": "แม่แบบ 2 — โบราณสถาน",
  "3": "แม่แบบ 3 — อยุธยา",
  "4": "แม่แบบ 4",
  "5": "แม่แบบ 5",
  "6": "แม่แบบ 6",
};

function selectedCoverTemplate() {
  const checked = document.querySelector('input[name="coverTemplate"]:checked');
  const option = checked?.closest(".coverTemplateOption");
  const image = option?.querySelector(".coverTemplateThumb");
  const id = checked?.value || "1";
  return {
    id,
    src: image?.getAttribute("src") || "/assets/cover-template.png",
    label: option?.getAttribute("title") || COVER_TEMPLATE_LABELS[id] || `แม่แบบ ${id}`,
  };
}

function syncCoverLiveStage({ keepResult = true } = {}) {
  const template = selectedCoverTemplate();
  if (coverLiveStageImage) {
    coverLiveStageImage.src = template.src;
    coverLiveStageImage.alt = template.label;
  }
  if (coverLiveStageBadge) coverLiveStageBadge.textContent = template.label;
  if (coverLiveStage) coverLiveStage.setAttribute("aria-label", `ตัวอย่างเคลื่อนไหว ${template.label}`);
  document.querySelectorAll(".coverTemplateOption").forEach((opt) => {
    opt.classList.toggle("coverTemplateOption--selected", opt.querySelector('input[name="coverTemplate"]')?.checked);
  });
  if (!keepResult && coverPreview) {
    coverPreview.hidden = true;
    coverPreview.removeAttribute("src");
    coverPreviewWrap?.classList.remove("has-result");
    clearCoverPreviewVideo();
    if (coverPreviewEmpty) coverPreviewEmpty.hidden = false;
    if (coverPreviewStatus?.dataset.state !== "loading") {
      setCoverPreviewStatus("idle", template.label);
    }
  } else if (coverPreviewStatus?.dataset.state === "idle") {
    setCoverPreviewStatus("idle", template.label);
  }
}

function syncCoverControlLabels() {
  if (coverFontSizeValue && coverFontSize) {
    const size = Number(coverFontSize.value);
    coverFontSizeValue.textContent = String(Number.isFinite(size) ? size : COVER_FONT_SIZE_DEFAULT);
  }
  if (coverLineSpacingValue && coverLineSpacing) {
    const spacing = Number(coverLineSpacing.value);
    coverLineSpacingValue.textContent = Number.isFinite(spacing)
      ? String(Number(spacing.toFixed(2)))
      : String(COVER_LINE_SPACING_DEFAULT);
  }
  if (coverOffsetXValue && coverOffsetX) {
    const offsetX = Number(coverOffsetX.value);
    coverOffsetXValue.textContent = String(Number.isFinite(offsetX) ? offsetX : COVER_OFFSET_X_DEFAULT);
  }
  if (coverOffsetYValue && coverOffsetY) {
    const offsetY = Number(coverOffsetY.value);
    coverOffsetYValue.textContent = String(Number.isFinite(offsetY) ? offsetY : COVER_OFFSET_Y_DEFAULT);
  }
}

function setCoverNumberInput(input, next, min, max, step) {
  if (!input) return;
  const value = clampNumber(roundToStep(next, step), min, max);
  input.value = String(step < 1 ? Number(value.toFixed(2)) : value);
  syncCoverControlLabels();
}

coverFontSizeDec?.addEventListener("click", () => {
  setCoverNumberInput(
    coverFontSize,
    (Number.isFinite(Number(coverFontSize?.value)) ? Number(coverFontSize.value) : COVER_FONT_SIZE_DEFAULT) - COVER_FONT_SIZE_STEP,
    COVER_FONT_SIZE_MIN,
    COVER_FONT_SIZE_MAX,
    COVER_FONT_SIZE_STEP
  );
});
coverFontSizeInc?.addEventListener("click", () => {
  setCoverNumberInput(
    coverFontSize,
    (Number.isFinite(Number(coverFontSize?.value)) ? Number(coverFontSize.value) : COVER_FONT_SIZE_DEFAULT) + COVER_FONT_SIZE_STEP,
    COVER_FONT_SIZE_MIN,
    COVER_FONT_SIZE_MAX,
    COVER_FONT_SIZE_STEP
  );
});
coverLineSpacingDec?.addEventListener("click", () => {
  setCoverNumberInput(
    coverLineSpacing,
    (Number.isFinite(Number(coverLineSpacing?.value)) ? Number(coverLineSpacing.value) : COVER_LINE_SPACING_DEFAULT) - COVER_LINE_SPACING_STEP,
    COVER_LINE_SPACING_MIN,
    COVER_LINE_SPACING_MAX,
    COVER_LINE_SPACING_STEP
  );
});
coverLineSpacingInc?.addEventListener("click", () => {
  setCoverNumberInput(
    coverLineSpacing,
    (Number.isFinite(Number(coverLineSpacing?.value)) ? Number(coverLineSpacing.value) : COVER_LINE_SPACING_DEFAULT) + COVER_LINE_SPACING_STEP,
    COVER_LINE_SPACING_MIN,
    COVER_LINE_SPACING_MAX,
    COVER_LINE_SPACING_STEP
  );
});
coverMoveLeft?.addEventListener("click", () => {
  setCoverNumberInput(
    coverOffsetX,
    (Number.isFinite(Number(coverOffsetX?.value)) ? Number(coverOffsetX.value) : COVER_OFFSET_X_DEFAULT) - COVER_OFFSET_STEP,
    COVER_OFFSET_MIN,
    COVER_OFFSET_MAX,
    COVER_OFFSET_STEP
  );
});
coverMoveRight?.addEventListener("click", () => {
  setCoverNumberInput(
    coverOffsetX,
    (Number.isFinite(Number(coverOffsetX?.value)) ? Number(coverOffsetX.value) : COVER_OFFSET_X_DEFAULT) + COVER_OFFSET_STEP,
    COVER_OFFSET_MIN,
    COVER_OFFSET_MAX,
    COVER_OFFSET_STEP
  );
});
coverMoveUp?.addEventListener("click", () => {
  setCoverNumberInput(
    coverOffsetY,
    (Number.isFinite(Number(coverOffsetY?.value)) ? Number(coverOffsetY.value) : COVER_OFFSET_Y_DEFAULT) - COVER_OFFSET_STEP,
    COVER_OFFSET_MIN,
    COVER_OFFSET_MAX,
    COVER_OFFSET_STEP
  );
});
coverMoveDown?.addEventListener("click", () => {
  setCoverNumberInput(
    coverOffsetY,
    (Number.isFinite(Number(coverOffsetY?.value)) ? Number(coverOffsetY.value) : COVER_OFFSET_Y_DEFAULT) + COVER_OFFSET_STEP,
    COVER_OFFSET_MIN,
    COVER_OFFSET_MAX,
    COVER_OFFSET_STEP
  );
});
coverPositionReset?.addEventListener("click", () => {
  if (coverOffsetX) coverOffsetX.value = String(COVER_OFFSET_X_DEFAULT);
  if (coverOffsetY) coverOffsetY.value = String(COVER_OFFSET_Y_DEFAULT);
  syncCoverControlLabels();
});

document.querySelectorAll('input[name="coverTemplate"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    syncCoverLiveStage({ keepResult: false });
  });
});
syncCoverLiveStage();

coverFontSize?.addEventListener("input", syncCoverControlLabels);
coverFont?.addEventListener("change", () => {
  if (generateCoverButton && !generateCoverButton.disabled) generateCoverButton.click();
});
coverLineSpacing?.addEventListener("input", syncCoverControlLabels);
coverOffsetX?.addEventListener("input", syncCoverControlLabels);
coverOffsetY?.addEventListener("input", syncCoverControlLabels);
syncCoverControlLabels();

pullCoverTitleButton?.addEventListener("click", () => {
  setPullCoverTitleBlinking(false);
  setGenerateCoverBlinking(true);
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
  setGenerateCoverBlinking(false);
  errorText.textContent = "";
  coverResult.textContent = "";
  coverResult.className = "result";

  syncCoverTitleFromStep4({ force: false });
  const titleText = coverTitle.value.replace(/^\s+|\s+$/g, "");
  if (!titleText) {
    coverResult.textContent = "กรุณาใส่ชื่อเรื่องหน้าปก หรือดึงจากขั้นตอนที่ 4";
    coverResult.className = "result error";
    setCoverPreviewStatus("error", "สร้างไม่สำเร็จ");
    return;
  }

  setBusy(generateCoverButton, true, "กำลังสร้างรูปหน้าปก...");
  setCoverPreviewStatus("loading", "กำลังสร้างรูป");
  coverPreviewWrap?.classList.add("is-generating");
  coverPreviewWrap?.classList.remove("has-result");
  if (coverPreview) coverPreview.hidden = true;
  clearCoverPreviewVideo();
  if (coverPreviewEmpty) coverPreviewEmpty.hidden = false;
  try {
    const baseUrl = apiBaseUrl();
    const checkedTemplate = document.querySelector('input[name="coverTemplate"]:checked');
    const templateId = checkedTemplate ? checkedTemplate.value : "1";
    const response = await fetch(`${baseUrl}/api/covers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: titleText,
        mode: "step5",
        templateId,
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
    syncIntroCoverAvailability();

    if (coverPreview._objectUrl) URL.revokeObjectURL(coverPreview._objectUrl);
    const objectUrl = URL.createObjectURL(blob);
    coverPreview._objectUrl = objectUrl;
    coverPreview.src = objectUrl;
    coverPreview.hidden = false;
    if (coverPreviewEmpty) coverPreviewEmpty.hidden = true;
    if (coverPreviewWrap) {
      coverPreviewWrap.hidden = false;
      coverPreviewWrap.classList.add("has-result");
    }

    coverDownloadLink.href = objectUrl;
    coverDownloadLink.download = filename;
    coverDownloadLink.hidden = false;

    const engineLabel = data.engine === "openai"
      ? "ใช้ OpenAI Images API (gpt-image-1)"
      : `ใช้เรนเดอร์ในเครื่อง (Sharp) — ฟอนต์: ${data.fontUsed || "Noto / Google Sans"}`;
    coverEngineHint.textContent = engineLabel;
    if (data.openaiError && data.engine === "local") {
      coverEngineHint.textContent += ` | OpenAI ไม่สำเร็จจึงใช้ fallback: ${data.openaiError}`;
    }

    suggestCoverForStep6(blob, filename);

    if (data.videoBase64) {
      const videoBinary = atob(data.videoBase64);
      const videoBytes = new Uint8Array(videoBinary.length);
      for (let i = 0; i < videoBinary.length; i += 1) videoBytes[i] = videoBinary.charCodeAt(i);
      const videoBlob = new Blob([videoBytes], { type: data.videoMimeType || "video/mp4" });
      const videoName = data.videoFilename || filename.replace(/\.png$/i, "") + "-sparkle.mp4";
      showCoverPreviewVideo(videoBlob, videoName);
    }

    setCoverPreviewStatus("success", data.videoBase64 ? "คลิปดาวกระพริบพร้อมแล้ว" : "สร้างสำเร็จ");
    coverResult.textContent = data.videoBase64
      ? "สร้างหน้าปกเป็นคลิป MP4 ดาวกระพริบแล้ว — ดูตัวอย่างด้านบน หรือไปขั้นตอนที่ 6 เพื่อต่อหน้าคลิปหลัก"
      : data.sparkleError
        ? `สร้างรูปหน้าปกแล้ว แต่ยังทำคลิปดาวกระพริบไม่ได้: ${data.sparkleError}`
        : "สร้างรูปหน้าปกสำเร็จแล้ว — ดูตัวอย่างด้านบน หรือไปขั้นตอนที่ 6 (ระบบใส่รูปนำหน้าให้อัตโนมัติแล้ว)";
  } catch (error) {
    setCoverPreviewStatus("error", "สร้างไม่สำเร็จ");
    coverResult.textContent = error.message;
    coverResult.className = "result error";
  } finally {
    coverPreviewWrap?.classList.remove("is-generating");
    setBusy(generateCoverButton, false, "เริ่มสร้างรูปหน้าปก");
  }
});

pullStep4VideoButton.addEventListener("click", () => {
  setPullStep4VideoBlinking(false);
  introResult.textContent = "";
  introResult.className = "result";
  if (!step4VideoBlob) {
    introVideoHint.textContent = "ยังไม่มีผลลัพธ์จากขั้นตอนที่ 4 — ทำขั้นตอนที่ 4 ให้เสร็จก่อน";
    syncStep6Ui();
    return;
  }
  introVideoFile.value = "";
  step6VideoBlob = step4VideoBlob;
  step6VideoFilename = step4VideoFilename;
  if (introVideoSourceStep4) introVideoSourceStep4.checked = true;
  updateIntroVideoHint();
});

introVideoFile.addEventListener("change", () => {
  clearStep6PulledVideo();
  if (introVideoSourceUpload) introVideoSourceUpload.checked = true;
  updateIntroVideoHint();
});

introImageFile?.addEventListener("change", () => {
  syncStep6Ui();
  blinkPullStep4VideoIfImageReady();
});

useStep5CoverButton?.addEventListener("click", () => {
  if (!latestCoverBlob) {
    syncIntroCoverAvailability();
    return;
  }
  suggestCoverForStep6(latestCoverBlob, latestCoverFilename || "cover.png");
});

introVideoSourceStep4?.addEventListener("change", () => {
  syncIntroVideoSourcePanels();
});

introVideoSourceUpload?.addEventListener("change", () => {
  syncIntroVideoSourcePanels();
});

function step6ClipTitle() {
  const fromCover = coverTitle?.value?.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim() || "";
  const fromStep4 = subtitleTitle?.value?.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim() || "";
  const fromTask = taskTitleInput?.value?.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim() || "";
  return fromCover || fromStep4 || fromTask || "";
}

function decodeResponseHeader(value) {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

introDownloadButton?.addEventListener("click", (event) => {
  if (!step6ResultObjectUrl || introDownloadButton.hidden) {
    event.preventDefault();
  }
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
    syncStep6Ui({ resultState: "error" });
    return;
  }
  if (!video && !step6VideoBlob) {
    introResult.textContent = "กรุณาใช้วิดีโอจากขั้นตอนที่ 4 หรืออัปโหลดไฟล์ MP4 เอง";
    introResult.className = "result error";
    syncStep6Ui({ resultState: "error" });
    return;
  }

  step6IntroBusy = true;
  if (introDownloadButton) {
    introDownloadButton.hidden = true;
    introDownloadButton.removeAttribute("href");
  }
  if (step6ResultObjectUrl) {
    URL.revokeObjectURL(step6ResultObjectUrl);
    step6ResultObjectUrl = "";
  }
  syncStep6Ui({ resultState: "loading" });
  setBusy(prependIntroButton, true, "กำลังสร้าง MP4...");
  try {
    const clipTitle = step6ClipTitle()
      || titleFromVideoFilename(video?.name || "")
      || titleFromVideoFilename(step6VideoFilename || "")
      || "งาน";
    const form = new FormData();
    form.set("image", image);
    form.set("title", clipTitle);
    if (video) {
      form.set("video", video);
    } else {
      // ASCII-safe multipart filename; real Thai title goes in `title` field.
      form.set("video", step6VideoBlob, "step6-video.mp4");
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

    const filename = decodeResponseHeader(response.headers.get("X-Final-Filename"))
      || (() => {
        const baseName = (video?.name || step6VideoFilename || "video.mp4").replace(/\.mp4$/i, "");
        return `intro-${baseName}.mp4`;
      })();
    const savedPath = decodeResponseHeader(response.headers.get("X-Final-Saved-Path"));

    const blob = await response.blob();
    const downloadUrl = URL.createObjectURL(blob);
    step6ResultObjectUrl = downloadUrl;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();

    if (introDownloadButton) {
      introDownloadButton.href = downloadUrl;
      introDownloadButton.download = filename;
      introDownloadButton.hidden = false;
    }

    introResult.textContent = savedPath
      ? `สร้าง MP4 สำเร็จแล้ว: ${filename} — บันทึกที่ ${savedPath}`
      : `สร้าง MP4 สำเร็จและดาวน์โหลดแล้ว: ${filename}`;
    syncStep6Ui({ resultState: "success" });
  } catch (error) {
    introResult.textContent = error.message;
    introResult.className = "result error";
    syncStep6Ui({ resultState: "error" });
  } finally {
    step6IntroBusy = false;
    setBusy(prependIntroButton, false, "สร้าง MP4 สุดท้าย");
    syncStep6Ui({
      resultState: introStatusResult?.dataset.state === "success"
        ? "success"
        : introStatusResult?.dataset.state === "error"
          ? "error"
          : undefined,
    });
  }
});

syncStep6Ui();

if (defaults.apiUrl) {
  loadServerDefaults().then(() => Promise.all([loadTasks(), loadCoverFonts(), loadScriptHistory()]));
} else {
  loadCoverFonts();
  loadScriptHistory();
}
