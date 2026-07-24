import { google } from "googleapis";
import { config, requireConfig } from "./config.js";

const HEADERS = ["taskId", "file_name", "status", "final_url", "updated_at", "message"];
let sheetsAvailable = null;

async function getSheetsClient() {
  requireConfig(["googleSheetId"]);
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

async function canUseSheets() {
  if (sheetsAvailable !== null) return sheetsAvailable;
  if (!config.googleSheetId) {
    sheetsAvailable = false;
    return false;
  }
  try {
    const sheets = await getSheetsClient();
    await sheets.spreadsheets.get({ spreadsheetId: config.googleSheetId });
    sheetsAvailable = true;
  } catch (error) {
    console.warn(`Google Sheets unavailable, continuing in local mode: ${error.message}`);
    sheetsAvailable = false;
  }
  return sheetsAvailable;
}

function cell(columnIndex, rowIndex) {
  const letters = [];
  let value = columnIndex + 1;
  while (value > 0) {
    const mod = (value - 1) % 26;
    letters.unshift(String.fromCharCode(65 + mod));
    value = Math.floor((value - mod) / 26);
  }
  return `${letters.join("")}${rowIndex}`;
}

export async function ensureSheetHeaders() {
  if (!(await canUseSheets())) return;
  const sheets = await getSheetsClient();
  const range = `${config.googleSheetTab}!1:1`;
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSheetId,
    range,
  });
  const existing = response.data.values?.[0] || [];
  if (HEADERS.every((header, index) => existing[index] === header)) return;

  await sheets.spreadsheets.values.update({
    spreadsheetId: config.googleSheetId,
    range: `${config.googleSheetTab}!A1:F1`,
    valueInputOption: "RAW",
    requestBody: { values: [HEADERS] },
  });
}

export async function readSheetTasks() {
  if (!(await canUseSheets())) return [];
  const sheets = await getSheetsClient();
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: config.googleSheetId,
    range: `${config.googleSheetTab}!A2:F`,
  });

  return (response.data.values || [])
    .map((row, index) => ({
      rowIndex: index + 2,
      taskId: row[0]?.trim(),
      fileName: row[1]?.trim(),
      status: row[2]?.trim() || "pending",
      finalUrl: row[3]?.trim() || "",
      updatedAt: row[4]?.trim() || "",
      message: row[5]?.trim() || "",
    }))
    .filter((row) => row.taskId);
}

export async function appendSheetTask({ taskId, fileName, status = "pending", message = "" }) {
  if (!(await canUseSheets())) return;
  await ensureSheetHeaders();
  const sheets = await getSheetsClient();
  const updatedAt = new Date().toISOString();
  await sheets.spreadsheets.values.append({
    spreadsheetId: config.googleSheetId,
    range: `${config.googleSheetTab}!A:F`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [[taskId, fileName, status, "", updatedAt, message]],
    },
  });
}

export async function updateSheetTask(rowIndex, patch) {
  if (!(await canUseSheets()) || !rowIndex) return;
  const sheets = await getSheetsClient();
  const updates = [];
  const fields = [
    ["status", 2],
    ["finalUrl", 3],
    ["updatedAt", 4],
    ["message", 5],
  ];

  for (const [key, columnIndex] of fields) {
    if (patch[key] !== undefined) {
      updates.push({
        range: `${config.googleSheetTab}!${cell(columnIndex, rowIndex)}`,
        values: [[patch[key]]],
      });
    }
  }

  if (updates.length === 0) return;
  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: config.googleSheetId,
    requestBody: {
      valueInputOption: "RAW",
      data: updates,
    },
  });
}
