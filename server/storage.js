import { Readable } from "node:stream";
import { Storage } from "@google-cloud/storage";
import { google } from "googleapis";
import { config, requireConfig } from "./config.js";

const storage = new Storage();

async function getDriveClient() {
  requireConfig(["googleDriveFolderId"]);
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/drive"],
  });
  return google.drive({ version: "v3", auth });
}

function bangkokDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const year = get("year");
  return {
    year,
    month: get("month"),
    day: get("day"),
    shortYear: year.slice(-2),
  };
}

function letterForIndex(index) {
  let value = index;
  let suffix = "";
  while (value > 0) {
    value -= 1;
    suffix = String.fromCharCode(65 + (value % 26)) + suffix;
    value = Math.floor(value / 26);
  }
  return suffix;
}

function safeTitle(value) {
  return String(value || "งาน")
    .normalize("NFC")
    .replace(/[\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "")
    .slice(0, 120) || "งาน";
}

async function nextDriveFilename(drive, dateSlug, title) {
  for (let index = 1; index <= 80; index += 1) {
    const letter = letterForIndex(index);
    const name = `${dateSlug.day}_${dateSlug.month}${letter}_${dateSlug.shortYear}${safeTitle(title)}.mp4`;
    const prefix = `${dateSlug.day}_${dateSlug.month}${letter}_${dateSlug.shortYear}`;
    const response = await drive.files.list({
      q: `'${config.googleDriveFolderId}' in parents and name contains '${prefix.replace(/'/g, "\\'")}' and trashed = false`,
      fields: "files(id)",
      pageSize: 1,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    if ((response.data.files || []).length === 0) return name;
  }
  throw new Error("Too many duplicate files for today's date.");
}

async function nextBucketObjectName(bucket, { title, extension, folder = "" }) {
  const prefixRoot = config.gcsPrefix ? `${config.gcsPrefix.replace(/^\/+|\/+$/g, "")}/` : "";
  const folderPath = folder ? `${folder.replace(/^\/+|\/+$/g, "")}/` : "";
  const basePath = `${prefixRoot}${folderPath}`;
  const dateSlug = bangkokDateParts();

  for (let index = 1; index <= 80; index += 1) {
    const letter = letterForIndex(index);
    const name = `${dateSlug.day}_${dateSlug.month}${letter}_${dateSlug.shortYear}${safeTitle(title)}.${extension}`;
    const [files] = await bucket.getFiles({
      prefix: `${basePath}${dateSlug.day}_${dateSlug.month}${letter}_${dateSlug.shortYear}`,
      maxResults: 1,
    });
    if (files.length === 0) return `${basePath}${name}`;
  }
  throw new Error("Too many duplicate files for today's date.");
}

async function uploadToCloudStorage({ buffer, taskId, title }) {
  requireConfig(["gcsBucket"]);
  const bucket = storage.bucket(config.gcsBucket);
  const objectName = await nextBucketObjectName(bucket, { title, extension: "mp4" });
  const file = bucket.file(objectName);

  await file.save(buffer, {
    contentType: "video/mp4",
    resumable: false,
    metadata: {
      metadata: { taskId },
    },
  });

  const finalName = objectName.split("/").pop();
  return {
    finalUrl: `https://storage.cloud.google.com/${config.gcsBucket}/${encodeURIComponent(objectName).replace(/%2F/g, "/")}`,
    finalName,
    storageObject: objectName,
    storageBucket: config.gcsBucket,
    provider: "Cloud Storage",
  };
}

export async function uploadImageBuffer({ buffer, title, contentType = "image/png", extension = "png", folder = "covers" }) {
  requireConfig(["gcsBucket"]);
  const bucket = storage.bucket(config.gcsBucket);
  const objectName = await nextBucketObjectName(bucket, { title, extension, folder });
  const file = bucket.file(objectName);

  await file.save(buffer, {
    contentType,
    resumable: false,
  });

  const finalName = objectName.split("/").pop();
  return {
    finalUrl: `https://storage.cloud.google.com/${config.gcsBucket}/${encodeURIComponent(objectName).replace(/%2F/g, "/")}`,
    finalName,
    storageObject: objectName,
    storageBucket: config.gcsBucket,
    provider: "Cloud Storage",
  };
}

async function uploadToDrive({ buffer, taskId, title }) {
  const drive = await getDriveClient();
  const dateSlug = bangkokDateParts();
  const name = await nextDriveFilename(drive, dateSlug, title);
  const created = await drive.files.create({
    supportsAllDrives: true,
    requestBody: {
      name,
      parents: [config.googleDriveFolderId],
      mimeType: "video/mp4",
      appProperties: { taskId },
    },
    media: {
      mimeType: "video/mp4",
      body: Readable.from(buffer),
    },
    fields: "id,name,webViewLink,webContentLink",
  });

  return {
    finalUrl: created.data.webViewLink || created.data.webContentLink,
    finalName: created.data.name,
    driveFileId: created.data.id,
    provider: "Google Drive",
  };
}

export async function uploadVideoFromUrl({ url, taskId, title }) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not download RunningHub video (${response.status}).`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (config.gcsBucket) return uploadToCloudStorage({ buffer, taskId, title });
  return uploadToDrive({ buffer, taskId, title });
}

export async function streamStoredObject({ bucketName, objectName }) {
  requireConfig(["gcsBucket"]);
  const bucket = storage.bucket(bucketName || config.gcsBucket);
  const file = bucket.file(objectName);
  const [exists] = await file.exists();
  if (!exists) throw new Error("File not found in Cloud Storage.");

  const [metadata] = await file.getMetadata();
  return {
    metadata,
    stream: file.createReadStream(),
  };
}

export async function storedObjectExists({ bucketName, objectName }) {
  requireConfig(["gcsBucket"]);
  const bucket = storage.bucket(bucketName || config.gcsBucket);
  const file = bucket.file(objectName);
  const [exists] = await file.exists();
  return exists;
}
