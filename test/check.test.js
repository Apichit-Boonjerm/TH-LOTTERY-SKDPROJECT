// ทดสอบตรรกะตรวจรางวัล/N3/ประวัติ: ดึงโค้ดจริงจาก index.html มารันใน vm (ไม่ต้องติดตั้งอะไร)
// ใช้: node --test test/        (Node 18+)
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(process.env.INDEX_HTML||path.join(__dirname,'..','index.html'),'utf8').replace(/\r\n/g,'\n').split('\n');
const grab=prefix=>{const l=src.find(x=>x.startsWith(prefix));if(!l)throw new Error('ไม่พบโค้ดใน index.html: '+prefix+' (ย้ายหรือเปลี่ยนชื่อ? แก้ test ให้ตรง)');return l};
const code=['const CK=[[','const ckCost=','const srt=','const nqOf=','const hClean='].map(grab).join('\n')+'\n;({CK,ckPay,n3Res,nqOf,nTot,hClean})';
const F=vm.runInNewContext(code,{curE:()=>null,Math,Object,Array,Number,String,Number});
const draw=(o={})=>({date:'2024-12-01',first:'669843',adjacent:['669842','669844'],second:['111111'],third:['222222'],fourth:['333333'],fifth:['444444'],front3:['123','456'],back3:['789','012'],last2:'61',...o});

test('ตรวจ 6 หลัก: รางวัลที่ 1 + เลขท้าย 3 + ท้าย 2 รวมกัน',()=>{
  // 669843 ตรงรางวัลที่ 1 (6,000,000) + ท้าย 3 ไม่ตรงชุด back3 + ท้าย 2 ไม่ตรง 61
  assert.equal(F.ckPay('669843',draw()),6000000);
});
test('ท้าย 2 ตัวอย่างเดียว = 2,000',()=>assert.equal(F.ckPay('000061',draw()),2000));
test('เลขท้าย 3 ตัว = 4,000 และเลขหน้า 3 ตัว = 4,000',()=>{
  assert.equal(F.ckPay('000789',draw()),4000);
  assert.equal(F.ckPay('123000',draw()),4000);
});
test('ข้างเคียงรางวัลที่ 1 = 100,000',()=>assert.equal(F.ckPay('669842',draw()),100000));
test('ไม่ถูกอะไรเลย = 0',()=>assert.equal(F.ckPay('000000',draw()),0));
test('ทั้งหน้า 3 และท้าย 3 พร้อมกันรวมเงิน',()=>assert.equal(F.ckPay('123789',draw()),8000));

test('N3: สามตรง (สามตัวท้ายของรางวัลที่ 1)',()=>{
  const r=F.n3Res('843',draw());assert.equal(r.s,true);assert.equal(r.t,false);
});
test('N3: โต๊ด = สลับหลัก และไม่ซ้ำกับสามตรง',()=>{
  for(const n of ['438','348','384','834','483']){const r=F.n3Res(n,draw());assert.equal(r.s,false,n);assert.equal(r.t,true,n)}
});
test('N3: ไม่ตรงเลย',()=>{const r=F.n3Res('111',draw());assert.deepEqual({...r},{s:false,t:false,two:false})});
test('N3: สองตรง = 2 ตัวท้ายของเลข 3 หลักตรงกับรางวัลเลขท้าย 2 ตัว',()=>{
  assert.equal(F.n3Res('361',draw()).two,true);   // 61 = last2
  assert.equal(F.n3Res('362',draw()).two,false);
});
test('N3: ตัวอย่างงวด 1 ธ.ค. 2567 (สามตรง 843, สองตรง 61)',()=>{
  const d=draw();assert.equal(F.n3Res('843',d).s,true);assert.equal(F.n3Res('061',d).two,true);
});

test('จำนวนใบ N3 ต่อเลข: ไม่ระบุ = 1, ระบุ = ตามที่ใส่',()=>{
  const e={n:['274','111'],q:{274:6}};
  assert.equal(F.nqOf(e,'274'),6);assert.equal(F.nqOf(e,'111'),1);assert.equal(F.nTot(e),7);
  assert.equal(F.nqOf(null,'274'),1);
});

test('hClean: ทิ้งรายการเสีย เก็บ n/q/pre และตัดเลขผิดรูปแบบ',()=>{
  const out=F.hClean([
    {k:'2026-12-16',t:['123456','12345','abcdef'],n:['274','27','x'],q:{274:6,999:2,'274x':3},p:80,a:'2026-12-10',pre:1},
    {k:'bad-date',t:[],n:[],p:0},
    {k:'2026-12-01',t:'x',p:0},
    null
  ]);
  assert.equal(out.length,1);
  const e=out[0];
  assert.deepEqual(e.t,['123456']);assert.deepEqual(e.n,['274']);
  assert.deepEqual({...e.q},{274:6});assert.equal(e.pre,1);assert.equal(e.p,80);
});
test('hClean: ไฟล์เก่าที่ไม่มี n/q ยังนำเข้าได้',()=>{
  const out=F.hClean([{k:'2025-01-16',t:['111111'],p:80}]);
  assert.deepEqual(out[0].n,[]);assert.deepEqual({...out[0].q},{});
});
test('hClean: ไม่ใช่อาร์เรย์ → ว่าง',()=>{assert.deepEqual(F.hClean(null),[]);assert.deepEqual(F.hClean({}),[])});
