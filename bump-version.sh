#!/bin/sh
# อัปเดตเลขเวอร์ชันใน index.html เป็น V.<major.minor.patch>.<yyyyMMddHHmm เวลาไทย>
# ใช้: ./bump-version.sh          (คงเลข 1.0.0 เปลี่ยนแค่เวลา)
#      ./bump-version.sh 1.1.0    (เปลี่ยนเลขเวอร์ชันด้วย)
cd "$(dirname "$0")" || exit 1
cur=$(grep -o 'V\.[0-9]*\.[0-9]*\.[0-9]*\.[0-9]\{12\}' index.html | head -1 | cut -d. -f2-4)
v=${1:-$cur}; v=${v:-1.0.0}
new="V.$v.$(TZ=Asia/Bangkok date +%Y%m%d%H%M)"
sed -i "s/V\.[0-9]*\.[0-9]*\.[0-9]*\.[0-9]\{12\}/$new/" index.html
echo "$new"
