// node test/dokunus.mjs : gerçek dokunma ve tuş girişiyle iki rol. Derlenmiş oyunu kendi sunucusunda açar.
import { spawn } from 'node:child_process'
import path from 'node:path'
import { tarayici, uyu } from './tarayici.mjs'

const PORT = 5280 + Math.floor(Math.random() * 40), KOK = path.join(import.meta.dirname, '..'), url = `http://127.0.0.1:${PORT}/?denetim&sabit&k=dusuk`
const sunucu = spawn('node', ['sunucu.mjs', String(PORT)], { cwd: KOK, stdio: 'ignore' }), sonuc = []
const say = (ad, ok, ek = '') => { sonuc.push(ok); console.log(ok ? '  geçti ' : '  KALDI ', ad, ek) }
/** Eşyayı odanın boş yerine, nakliyeciyi karşısına koyar. */
const KUR = `window.__karsi=(e,u=.9)=>{ const o=__o.el; for(const q of o.L) if(q!==e&&Math.hypot(q.x-.9,q.z-.6)<1.8&&q.serbest){ q.x=-3; q.z=2.4; q.y=0 } e.x=.9; e.z=.6; e.y=0; e.yerde=true; o.nak.yerlestir(.9,.6+e.tur.yar+u,Math.PI); __o.kam.yaw=Math.PI; __o.kam.ilk=true }`
async function telefon() {
  const t = await tarayici({ en: 402, boy: 760, dokunur: true, dpr: 1 }); const orta = async id => t.de(`(()=>{ const r=document.querySelector('#${id}').getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2] })()`)
  await t.ac(url); await t.de(KUR); const [bx, by] = await t.de(`(()=>{ const r=document.querySelector('[data-is=oynaSak]').getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2] })()`)
  await t.dokun(bx, by); await t.bekle(`__o.mod=='el'&&__o.ben`); say('telefon: "Eşyaya dönüş" düğmesi eli açtı', true); await uyu(1500)
  await t.de(`__o.ben.esya.donus('ordek'); __karsi(__o.ben.esya,2.4)`); const a = await t.de('[__o.ben.esya.x,__o.ben.esya.z]'); await t.sur(90, 560, 90, 480, 0.7); const b = await t.de('[__o.ben.esya.x,__o.ben.esya.z]'); say('telefon: sürükleyince yürüyor', Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.4, Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2) + ' m')
  await t.dokun(...await orta('bZip')); await uyu(120); say('telefon: zıplıyor', await t.de('!__o.ben.esya.yerde')); await uyu(900)
  await t.de('__o.ben.zarT=0'); const k = await t.de('__o.ben.esya.tur.kod'); await uyu(80); await t.dokun(...await orta('bZar')); await uyu(150); say('telefon: zar başka eşyaya çeviriyor', k != await t.de('__o.ben.esya.tur.kod'))
  await t.de(`__o.el.hazirlik=.01; __o.el.nakBot.adim=()=>{}`); await t.bekle(`__o.el.evre=='tasi'`); await uyu(900); await t.de(`__karsi(__o.ben.esya); __o.el.kaldir(__o.ben.esya)`); await t.bekle(`__o.ben.durum=='kucakta'&&!__o.el.nak.mesgul`)
// Tepki süresi kural testlerinde ölçülür; burada makine yükünden bağımsız olarak kaydırmanın doğru yönde oyuna vardığına bakılır.
  await t.de(`(()=>{ const o=__o.el, d=o.dengele.bind(o); window.__d=null; o.dengele=(s,y)=>{ if(s===__o.ben) window.__d??={y,tepki:s.tepki,geril:o.nak.geril}; d(s,y) } })()`)
  // parmak indikten hemen sonra sayfa 300 ms takılır (kare atlayan telefon): kaydırma yine de anlaşılmalı
  await t.de(`__o.el.salla(1); document.querySelector('#c').addEventListener('pointerdown',()=>setTimeout(()=>{ const b=performance.now(); while(performance.now()-b<300); },0),{once:true})`); await uyu(120); await t.sur(260, 380, 150, 380, 0.16); try { await t.bekle('__d', 2500) } catch { /* aşağıda kalır */ } const d = await t.de('__d'); say('telefon: kaydırma denge tepkisi oldu', d?.y == -1 && (d.tepki == 'bekle' || !!d.geril), JSON.stringify(d))
  say('telefon: konsol temiz', !t.hatalar.length, t.hatalar[0] ?? ''); t.kapat()
}
async function bilgisayar() {
  const t = await tarayici({ en: 900, boy: 560 }); await t.ac(url); await t.de(KUR); await t.de(`document.querySelector('[data-is=oynaNak]').click()`); await t.bekle(`__o.mod=='el'`); await t.de('__o.el.hazirlik=.01'); await t.bekle(`__o.el.evre=='tasi'`)
  const z = await t.de('__o.el.nak.z'); await t.tus('KeyW', 0.8); say('bilgisayar: W ile yürüyor', await t.de('__o.el.nak.z') < z - 0.6)
  await t.de(`window.__g=__o.el.L.find(e=>e.kacak<0&&e.tur.boy=='orta'); for(const s of __o.el.saklananlar){ s.bot=null; s.esya.x=-3; s.esya.z=-1.8 } __karsi(__g,.5)`); await uyu(250); await t.tus('Space'); await t.bekle(`__o.el.nak.yuk===__g&&!__o.el.nak.mesgul`, 4000); say('bilgisayar: boşluk ile kaldırdı', true)
  await t.tus('KeyE'); await uyu(150); say('bilgisayar: E ile salladı', await t.de('!!__g.yalpa')); await uyu(1300); await t.tus('Space'); await t.bekle('!__o.el.nak.yuk&&!__o.el.nak.mesgul', 3000)
  await t.de(`window.__k=__o.el.saklananlar[0].esya; __karsi(__k,1.3)`); await uyu(300); await t.tus('KeyF'); await t.bekle(`__o.el.saklananlar[0].durum=='yakalandi'`, 3000); say('bilgisayar: F ile çiviledi', true)
  await t.de(`__o.el.sure=.01`); await t.bekle(`__o.mod=='sonuc'`, 9000); say('bilgisayar: sonuç ekranı geldi', await t.de(`document.querySelector('#sonB').textContent.length>3`), await t.de(`document.querySelector('#sonB').textContent`))
  await t.de(`document.querySelector('#degis').click()`); await t.bekle(`__o.mod=='el'&&__o.ben!=null`); say('bilgisayar: rol değişti', true); await t.tus('Escape'); await t.bekle(`__o.mod=='acilis'`); say('bilgisayar: Esc ana ekrana döndü', true); await t.de(`document.querySelector('#albumB').click()`); say('bilgisayar: albüm açılıyor', await t.de(`document.querySelectorAll('#albumI div').length`) > 40)
  say('bilgisayar: konsol temiz', !t.hatalar.length, t.hatalar[0] ?? ''); t.kapat()
}
await uyu(400)
await Promise.all([telefon, bilgisayar].map(f => f().catch(e => say(f.name, false, e.message))))
sunucu.kill(); process.exit(sonuc.every(Boolean) ? 0 : 1)
