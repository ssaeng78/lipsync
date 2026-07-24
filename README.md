# RunningHub Auto Lipsync

เว็บนี้เริ่มตั้งแต่สร้างเสียงจนถึงเก็บวิดีโอเข้า Google Drive:

1. กรอกข้อความ
2. ใส่ ElevenLabs API และ Voice ID
3. เลือก `eleven_v3 enhance`
4. สร้างเสียงและกด play เพื่อตรวจฟัง
5. ใส่รูปต้นแบบ
6. ใส่ RunningHub App ID และ API
7. ส่งงาน lipsync เข้า RunningHub แล้วได้ `taskId`
8. ระบบเช็กเองทุก 5 นาที
9. ถ้าเสร็จแล้ว ระบบดาวน์โหลด MP4 เข้า Google Drive
10. ตั้งชื่อไฟล์เป็นวันที่เดือนปีตามด้วยตัวอักษรและชื่องาน เช่น `20260617A_ทดสอบ.mp4`
11. ถ้าวันเดียวกันมีหลายไฟล์ จะไล่ `B`, `C` เช่น `20260617B_ทดสอบ2.mp4`

## เปิดหน้าเว็บในเครื่อง

หน้าเว็บเป็น static frontend:

```bash
python3 -m http.server 5173 -d public
```

เปิด `http://localhost:5173`

ในช่อง `Cloud Run API URL` ให้ใส่ URL ของ Cloud Run เช่น:

```text
https://runninghub-auto-lipsync-xxxxx.a.run.app
```

## Google Sheet

สร้างชีตชื่อ `Tasks` และใส่หัวตารางแถวแรก:

```text
taskId | file_name | status | final_url | updated_at | message
```

ระบบจะเพิ่มแถวให้อัตโนมัติเมื่อเริ่ม lipsync:

```text
taskId | auto-date-title.mp4 | pending |  | timestamp | ชื่องาน
```

## Environment สำหรับ Cloud Run

```text
PORT=8080
GOOGLE_CLOUD_PROJECT=your-gcp-project-id
FIRESTORE_COLLECTION=runninghub_tasks
RUNNINGHUB_API_KEY=your-runninghub-key
RUNNINGHUB_BASE_URL=https://www.runninghub.ai
RUNNINGHUB_WEBAPP_ID=1958603650090299393
ELEVENLABS_API_KEY=your-elevenlabs-key
ELEVENLABS_VOICE_ID=MiSKw9muNFCARAc67m5w
GOOGLE_SHEET_ID=your-sheet-id
GOOGLE_SHEET_TAB=Tasks
GOOGLE_DRIVE_FOLDER_ID=your-drive-folder-id
SCHEDULER_SECRET=change-me
```

หมายเหตุ: หน้าเว็บมีช่อง API key เพื่อให้ทดสอบหรือใช้ key เฉพาะงานได้ แต่สำหรับงานอัตโนมัติระยะยาว แนะนำตั้ง key เป็น environment บน Cloud Run

## สิทธิ์ที่ต้องให้ Service Account

- Firestore User
- Google Sheet: share sheet ให้ service account เป็น Editor
- Google Drive folder: share folder ปลายทางให้ service account เป็น Editor
- เปิดใช้งาน Google Sheets API และ Google Drive API ในโปรเจกต์

## Deploy Cloud Run

```bash
gcloud run deploy runninghub-auto-lipsync \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=PROJECT_ID,GOOGLE_SHEET_ID=SHEET_ID,GOOGLE_SHEET_TAB=Tasks,GOOGLE_DRIVE_FOLDER_ID=DRIVE_FOLDER_ID,FIRESTORE_COLLECTION=runninghub_tasks,RUNNINGHUB_BASE_URL=https://www.runninghub.ai,RUNNINGHUB_WEBAPP_ID=1958603650090299393,SCHEDULER_SECRET=CHANGE_ME \
  --set-secrets RUNNINGHUB_API_KEY=RUNNINGHUB_API_KEY:latest,ELEVENLABS_API_KEY=ELEVENLABS_API_KEY:latest
```

## Cloud Scheduler ทุก 5 นาที

```bash
gcloud scheduler jobs create http runninghub-check-every-5m \
  --location asia-southeast1 \
  --schedule "*/5 * * * *" \
  --uri "https://YOUR-CLOUD-RUN-URL/api/sync" \
  --http-method POST \
  --headers "x-scheduler-secret=CHANGE_ME"
```

## API

- `POST /api/tts` สร้างเสียงด้วย ElevenLabs `eleven_v3`
- `POST /api/lipsync` รับรูป+เสียง ส่งเข้า RunningHub และบันทึก `taskId`
- `GET /api/tasks` อ่านสถานะจาก Sheet และ Firestore
- `POST /api/sync` เช็ก RunningHub, ดาวน์โหลด MP4, อัปโหลดเข้า Google Drive, อัปเดต Sheet
