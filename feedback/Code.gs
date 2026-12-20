/**
 * รับ feedback จากเว็บแล้วเขียนลง Google Sheet
 * วิธีติดตั้งดูใน README.md หัวข้อ "ระบบ Feedback (Google Sheet)"
 */
const SHEET_NAME = 'Feedback';
const SHEET_ID = ''; // ใส่ ID ของ Google Sheet (ข้อความยาวใน URL ระหว่าง /d/ กับ /edit) ถ้าสคริปต์ไม่ได้สร้างจากเมนู ส่วนขยาย ของชีตนั้น (เว้นว่าง = ใช้ชีตที่สคริปต์ผูกอยู่)
const NOTIFY_EMAIL = ''; // ใส่อีเมลถ้าอยากให้แจ้งเตือนเมื่อมีความเห็นใหม่ (เว้นว่าง = ไม่ส่ง)

function doPost(e) {
  try {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (d.hp) return out_('ok');                      // ช่องดักบอท (honeypot) ถ้ามีค่า = บอท
    const msg = clean_(d.msg, 1000);
    const rt = d.rate || {};
    const hasRate = ['all', 'ease', 'acc', 'ocr', 'speed'].some(k => +rt[k] > 0);
    if (!msg && !hasRate && !d.rec) return out_('empty');
    const lock = LockService.getScriptLock();
    lock.waitLock(8000);
    try {
      const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
      if (!ss) throw new Error('สคริปต์ไม่ได้ผูกกับ Google Sheet ใส่ SHEET_ID ที่ต้นไฟล์');
      const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(['เวลา', 'ประเภท', 'คะแนนรวม', 'ใช้งานง่าย', 'ข้อมูลถูกต้อง', 'สแกน OCR', 'ความเร็ว', 'ฟังก์ชันที่ใช้บ่อย', 'แนะนำต่อ', 'ข้อความ', 'ติดต่อ', 'เวอร์ชันเว็บ', 'หน้าจอ', 'เบราว์เซอร์', 'แท็บ']);
        sh.setFrozenRows(1);
      }
      const star = k => { const v = +rt[k]; return v >= 1 && v <= 5 ? v : ''; };
      const used = (Array.isArray(d.used) ? d.used : []).slice(0, 10).map(x => clean_(x, 30)).join(', ');
      sh.appendRow([new Date(), clean_(d.type, 20), star('all'), star('ease'), star('acc'), star('ocr'), star('speed'), used, clean_(d.rec, 20), msg,
                    clean_(d.contact, 80), clean_(d.ver, 40), clean_(d.scr, 20), clean_(d.ua, 200), clean_(d.tab, 20)]);
    } finally {
      lock.releaseLock();
    }
    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Feedback ใหม่: ' + clean_(d.type, 20), msg + '\n\nติดต่อ: ' + clean_(d.contact, 80));
    }
    return out_('ok');
  } catch (err) {
    return out_('error: ' + err.message);
  }
}

function doGet() { return out_('feedback endpoint ready'); }

// เรียกใช้ฟังก์ชันนี้จากตัวแก้ไข Apps Script (ปุ่ม เรียกใช้) เพื่อทดสอบเขียนชีตและขออนุญาตสิทธิ์ครั้งแรก
function testWrite() {
  const r = doPost({ postData: { contents: JSON.stringify({ type: 'ทดสอบระบบ', msg: '[ทดสอบ] ลบแถวนี้ได้', ver: 'test' }) } });
  Logger.log(r.getContent());
}

// กันสูตรใน Sheet (formula injection): ข้อความที่ขึ้นต้นด้วย = + - @ ใส่ ' นำหน้า
function clean_(v, max) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function out_(t) { return ContentService.createTextOutput(t); }
