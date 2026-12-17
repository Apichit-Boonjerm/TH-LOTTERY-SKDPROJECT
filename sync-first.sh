#!/bin/sh
# รันก่อนเริ่มแก้ทุกครั้ง (โดยเฉพาะเมื่อทำงานหลายเครื่อง): ดึงของใหม่จาก GitHub และบอกว่าเราตามหลังไหม
cd "$(dirname "$0")" || exit 1
git fetch -q origin || { echo "fetch ไม่สำเร็จ (ไม่มีเน็ต?)"; exit 1; }
b=$(git rev-parse --abbrev-ref HEAD)
behind=$(git rev-list --count "HEAD..origin/$b" 2>/dev/null || echo 0)
ahead=$(git rev-list --count "origin/$b..HEAD" 2>/dev/null || echo 0)
dirty=$(git status --porcelain | wc -l)
echo "สาขา $b · นำหน้า GitHub $ahead คอมมิต · ตามหลัง $behind คอมมิต · ไฟล์ที่ยังไม่คอมมิต $dirty"
if [ "$behind" -gt 0 ]; then
  echo "⚠ มีของใหม่บน GitHub ให้รวมก่อนแก้: git pull   (ถ้ามีไฟล์ค้าง ให้คอมมิตก่อน)"
  exit 2
fi
echo "✓ เป็นปัจจุบันแล้ว แก้ได้"
