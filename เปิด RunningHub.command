#!/bin/bash

PROJECT_DIR="/Users/admin/Desktop/เณร/runinghub"
URL="http://127.0.0.1:8080/"

cd "$PROJECT_DIR" || {
  echo "ไม่พบโฟลเดอร์โครงการ: $PROJECT_DIR"
  read -p "กด Enter เพื่อปิดหน้าต่าง..."
  exit 1
}

# ติดตั้ง node_modules ถ้ายังไม่มี
if [ ! -d "node_modules" ]; then
  echo "ไม่พบ node_modules กำลังติดตั้ง dependencies..."
  npm install || {
    echo "ติดตั้ง dependencies ล้มเหลว โปรดตรวจสอบว่าติดตั้ง Node.js หรือยัง"
    read -p "กด Enter เพื่อปิดหน้าต่าง..."
    exit 1
  }
fi

# ตรวจสอบว่าพอร์ต 8080 ถูกเปิดใช้งานอยู่หรือไม่
if lsof -iTCP:8080 -sTCP:LISTEN -n -P >/dev/null 2>&1; then
  echo "RunningHub กำลังทำงานอยู่แล้วที่พอร์ต 8080"
  echo "กำลังเปิดหน้าเว็บ: $URL"
  open "$URL"
  exit 0
fi

echo "กำลังเปิด RunningHub..."
echo "URL: $URL"
echo ""
echo "อย่าปิดหน้าต่างนี้ระหว่างใช้งานเว็บ"
echo "หากต้องการหยุดการทำงาน ให้กด Control + C หรือปิดหน้าต่างนี้"
echo ""

(sleep 1.5 && open "$URL") &
node server/index.js
