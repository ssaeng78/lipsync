import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 8080),
  projectId: process.env.GOOGLE_CLOUD_PROJECT,
  firestoreCollection: process.env.FIRESTORE_COLLECTION || "runninghub_tasks",
  runninghubApiKey: process.env.RUNNINGHUB_API_KEY,
  runninghubBaseUrl: process.env.RUNNINGHUB_BASE_URL || "https://www.runninghub.ai",
  runninghubWebappId: process.env.RUNNINGHUB_WEBAPP_ID || "1958603650090299393",
  /** AI App node for positive_prompt (app 1958603650090299393 → node 305). */
  runninghubPromptNodeId: process.env.RUNNINGHUB_PROMPT_NODE_ID || "305",
  elevenlabsApiKey: process.env.ELEVENLABS_API_KEY,
  elevenlabsVoiceId: process.env.ELEVENLABS_VOICE_ID || "MiSKw9muNFCARAc67m5w",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  // GPT-5.6 Terra — explicit id (alias gpt-5.6 routes to Sol, not Terra)
  openaiScriptModel:
    process.env.OPENAI_SCRIPT_MODEL
    || process.env.OPENAI_MODEL
    || "gpt-5.6-terra",
  googleSheetId: process.env.GOOGLE_SHEET_ID,
  googleSheetTab: process.env.GOOGLE_SHEET_TAB || "Tasks",
  googleDriveFolderId: process.env.GOOGLE_DRIVE_FOLDER_ID,
  gcsBucket: process.env.GCS_BUCKET,
  gcsPrefix: process.env.GCS_PREFIX || "runninghub",
  schedulerSecret: process.env.SCHEDULER_SECRET,
  /** Desktop folder for Step 6 final MP4 saves (date+letter+title naming). */
  finalMp4Dir:
    process.env.FINAL_MP4_DIR
    || "/Users/admin/Desktop/เณร/เณรน้อยร้อยธรรม",
};

export function requireConfig(keys) {
  const missing = keys.filter((key) => !config[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required configuration: ${missing.join(", ")}`);
  }
}
