// service worker: (1) แจ้งเตือนของระบบ (2) แคชไว้ใช้ตอนเน็ตหลุด
// ข้อมูล/ตัวเว็บ: ลองเน็ตก่อน สำเร็จก็เก็บสำเนาไว้ ถ้าเน็ตหลุดค่อยใช้สำเนา (ไม่ทำให้เห็นของเก่าตอนออนไลน์)
// ไฟล์ OCR ใหญ่: เก็บหลังโหลดครั้งแรก ครั้งต่อไปใช้จากแคชเลย
const C='lotto-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),ocr=u.origin===location.origin&&u.pathname.includes('/ocr/'),
    data=u.pathname.endsWith('/all.json'),page=r.mode==='navigate'||(u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('.html')||u.pathname.endsWith('.css')));
  if(!(ocr||data||page))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    if(ocr){const h=await c.match(r);if(h)return h}
    try{const n=await fetch(r);if(n&&n.ok&&!u.search&&(n.type==='basic'||n.type==='cors'))c.put(r,n.clone()).catch(()=>{});return n}
    catch(err){const h=await c.match(r,{ignoreSearch:true});if(h)return h;throw err}
  })())});
