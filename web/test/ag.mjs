// node test/ag.mjs [kişi=3] : gerçek sunucu ve ayrı tarayıcılarla tam maç; botlar oyuncuların yerine oynar. FOTO=on-ek ile görüntü alır.
import { oyunSunucusu, tarayici, uyu } from './tarayici.mjs'

const K = +(process.argv[2] ?? 3), PORT = await oyunSunucusu()
const SABIR = 20000 // koşul sağlanınca hemen biter; yavaş çizilen sayfada oyun saati geride kaldığı için bol tutulur
const url = `http://127.0.0.1:${PORT}/?denetim&sabit&k=dusuk${process.env.GUN ? "&gun=" + process.env.GUN : ""}`
const T = await Promise.all(Array.from({ length: K }, () => tarayici({ en: 520, boy: 320 })))
const kontrol = []; const say = (ad, ok, ek = '') => { kontrol.push(ok); console.log(ok ? '  geçti ' : '  KALDI ', ad, ek) }
const PILOT = `(()=>{ const o=__o; let son=null; setInterval(()=>{ const e=o.el; if(!e||e===son||o.mod!='el') return; son=e; window.__azami=0; if(e.k.nakKim&&!e.sessiz&&o.hakem){ new o.BotNakliyeci(e,o.HUYLAR[1]) } else if(o.ben){ new o.BotSaklanan(e,o.ben,.8) } },30) })()`
try {
  await uyu(400); await T[0].ac(url); await T[0].de('__o.lobi()'); await T[0].bekle('__o.bag.kisiler.length==1')
  const kod = await T[0].de('__o.bag.kod')
  await Promise.all(T.slice(1).map(t => t.ac(url + '&oda=' + kod))); await T[0].bekle(`__o.bag.kisiler.length==${K}`)
  say('herkes odada', true, kod); await Promise.all(T.map(t => t.de(PILOT))); if (process.env.FOTO) await T[0].foto(process.env.FOTO + '-lobi.jpg')
  for (let el = 0; el < Math.min(K, +(process.env.EL ?? 1)); el++) {
    await T[0].de(el ? '__o.sonrakiEl()' : '__o.macBasla()'); await Promise.all(T.map(t => t.bekle(`__o.mod=='el'&&__o.el?.evre=='saklan'`)))
    const tur = await Promise.all(T.map(t => t.de('__o.el.L.map(e=>e.gor).join()'))); say(`el ${el + 1}: aynı oda kuruldu`, new Set(tur).size == 1)
    await T[el].bekle(`__o.hakem!=null`); await T[el].de('__o.el.hazirlik=2'); let sapma = 0, n = 0, foto = 0
    const b = Date.now()
    while (Date.now() - b < 45000 && (await T[el].de('__o.mod')) == 'el') {
      const D = await Promise.all(T.map(t => t.de(`JSON.stringify({m:__o.mod,v:__o.el.evre,n:[__o.el.nak.x,__o.el.nak.z],S:__o.el.saklananlar.map(s=>[s.esya.x,s.esya.z,s.durum,s.esya.tur.kod])})`).then(JSON.parse)))
      if (D.every(d => d.m == 'el' && d.v == 'tasi')) { n++; for (const d of D.slice(1)) { sapma = Math.max(sapma, Math.hypot(d.n[0] - D[0].n[0], d.n[1] - D[0].n[1])); d.S.forEach((s, i) => { if (s[2] == 'serbest' && D[0].S[i][2] == 'serbest') sapma = Math.max(sapma, Math.hypot(s[0] - D[0].S[i][0], s[1] - D[0].S[i][1])) }) } }
      if (process.env.FOTO && foto < 3 && Date.now() - b > 5000 * (foto + 1)) { await Promise.all(T.map((t, i) => t.foto(`${process.env.FOTO}-${el}-${foto}-${i}.jpg`))); foto++ }
      await uyu(140)
    }
    const son = await Promise.all(T.map(t => t.de('__o.el.L.map(e=>e.gor).join()'))); if ((await T[el].de('__o.mod')) == 'el') say('eşya türleri herkeste aynı', new Set(son).size == 1, son[0] == tur[0] ? 'hiç dönüşen olmadı' : '')
    say('yerler birbirini tutuyor', n > 10 && sapma < 1.1, `${n} örnek, en çok ${sapma.toFixed(2)} m`)
    if ((await T[el].de('__o.mod')) == 'el') await T[el].de(`__o.el.sure=0.05`)
    await Promise.all(T.map(t => t.bekle(`__o.mod=='sonuc'`, SABIR))).catch(async h => { console.log((await Promise.all(T.map(t => t.de(`JSON.stringify({mod:__o.mod,evre:__o.el?.evre,sure:__o.el?.sure,sonuc:!!__o.el?.sonuc,sessiz:__o.el?.sessiz,hakem:!!__o.hakem,yuk:__o.el?.nak.yuk?.tur.kod,mesgul:__o.el?.nak.mesgul,S:__o.el?.saklananlar.map(s=>s.durum),kopuk:!document.querySelector('#kopuk').classList.contains('yok')})`)))).join('\n')); throw h })
    const P = await Promise.all(T.map(t => t.de(`JSON.stringify([__o.puan,__o.el.saklananlar.map(s=>s.durum),__o.el.sonuc])`))); say('sonuç ve puan herkeste aynı', new Set(P).size == 1, P[0].slice(0, 230)); if (new Set(P).size > 1) console.log(P.join('\n'))
    if (process.env.FOTO) await Promise.all(T.map((t, i) => t.foto(`${process.env.FOTO}-${el}-son-${i}.jpg`)))
  }
  if (process.env.KOPMA) { // saklanan kopar, bot devralır, dönünce sürer; sonra yeni el
    const m = await T[0].de('__o.sonrakiEl(); __o.el?1:0'); await Promise.all(T.map(t => t.bekle(`__o.mod=='el'`))); const h = (await Promise.all(T.map(t => t.de('__o.hakem!=null')))).indexOf(true), k = h == 1 ? 2 % K : 1
    await T[h].de('__o.el.hazirlik=1'); await uyu(2500); await T[h].de(`(()=>{ const n=__o.el.nak; __o.el.nakBot=null; n.is=null; n.gir={x:0,z:0} })()`) // bot nakliyeci oyuncuyu yakalayıp sonraki adımları bozmasın
    await T[k].de('__o.bag.w.close()'); await T[h].bekle(`__o.bag.kisiler.some(k=>!k.bagli)`, SABIR).catch(() => {}); await T[k].bekle(`__o.bag.w.readyState==1`, SABIR); await uyu(900)
    const z = await Promise.all([T[h], T[k]].map(t => t.de('__o.el.sure'))); say('kopan oyuncu eline döndü', Math.abs(z[0] - z[1]) < 1.2 && (await T[k].de(`__o.mod`)) == 'el', z.map(x => x.toFixed(1)).join(' / ')); void m
    // sayfayı yenileyen aynı yere döner
    const ben = await T[k].de('__o.ben?.no'); await T[k].ac(url + '&oda=' + kod); await T[k].bekle(`__o.mod=='el'&&__o.ben!=null`, SABIR); say('sayfayı yenileyen aynı eşyaya döndü', (await T[k].de('__o.ben.no')) == ben)
  }
  if (process.env.KOPMA) { // nakliyeci çarpınca başka cihazdaki oyuncu da gerçek eşya kadar kayar; kaymasaydı sahte olduğu belli olurdu
    const h = (await Promise.all(T.map(t => t.de('__o.hakem!=null')))).indexOf(true), k = h == 1 ? 0 : 1, no = await T[k].de('__o.ben.no'), it = async gercek => {
      await T[h].de(`(()=>{ const o=__o.el, s=o.saklananlar[${no}]; o.nakBot={adim(){ o.nak.gir.x=o.nak.gir.z=0 },yuklendi(){},duydu(){},pufladi(){},unut(){},kamasti(){}}; o.nak.is=null; o.nak.yerlestir(3,2.4,0); o.sure=100; for(const e of o.L) if(e!==s.esya&&e.serbest){ e.x=-3.2; e.z=2.4; e.y=0 } o.kediler[0].x=-3; o.kediler[0].z=-2; if(s.esya.tur.kod!='ordek') s.esya.donus('ordek') })()`)
      await T[k].de(`(()=>{ const b=__o.ben; b.bot={adim(){ b.istek={x:0,z:0} },sallandi(){}}; b.esya.x=${gercek ? -2.6 : 1.4}; b.esya.z=${gercek ? -1 : 0.9}; b.esya.y=0 })()`); await uyu(700)
      return T[h].de(`new Promise(r=>{ const o=__o.el, n=o.nak, s=o.saklananlar[${no}], e=${gercek} ? o.L.find(q=>q.kacak<0&&q.serbest) : s.esya; if(${gercek}){ e.donus('ordek'); e.x=1.4; e.z=.9; e.y=0 } const z0=e.z; n.yerlestir(1.4,1.5,Math.PI); o.nakBot.adim=()=>{ n.gir.x=0; n.gir.z=-1 }; const t0=o.zaman, f=()=>{ if(o.zaman-t0<1){ requestAnimationFrame(f); return } n.gir.z=0; o.nakBot.adim=()=>{ n.gir.x=n.gir.z=0 }; r(z0-e.z) }; f() })`)
    }
    const gercek = await it(true), sahte = await it(false); await uyu(500); const [a, b] = await Promise.all([T[h], T[k]].map(t => t.de(`(()=>{ const e=__o.el.saklananlar[${no}].esya; return [e.x,e.z] })()`)))
    say('çarpınca sahte de gerçek kadar kayar', gercek > 0.3 && Math.abs(sahte - gercek) < 0.35 * gercek, `gerçek ${gercek.toFixed(2)} m, sahte ${sahte.toFixed(2)} m`); say('itilen eşya iki cihazda aynı yerde', Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.12, [...a, ...b].map(x => x.toFixed(2)).join(' '))
  }
  if (process.env.KOPMA) { // itildikten hemen sonra sayfayı yenileyen, itişi ikinci kez yemez
    const h = (await Promise.all(T.map(t => t.de('__o.hakem!=null')))).indexOf(true), k = h == 1 ? 0 : 1, no = await T[k].de('__o.ben.no'), yer = `(()=>{ const e=__o.el.saklananlar[${no}].esya; return [e.x,e.z] })()`
    await T[h].de(`window.__dur=setInterval(()=>{ const b=__o.el.saklananlar[${no}].bot; if(b) b.adim=()=>{ __o.el.saklananlar[${no}].istek={x:0,z:0} } },5)`); const once = await T[h].de(yer); await T[k].ac(url + '&oda=' + kod); await T[k].bekle(`__o.mod=='el'&&__o.ben?.durum=='serbest'`, SABIR); await T[k].de(`__o.ben.bot={adim(){ __o.ben.istek={x:0,z:0} },sallandi(){}}`); let sap = 0
    for (let i = 0; i < 12; i++) { const y = await T[h].de(yer); sap = Math.max(sap, Math.hypot(y[0] - once[0], y[1] - once[1])); await uyu(120) }
    await T[h].de('clearInterval(__dur)'); say('yenileyen oyuncunun eşyası yerinden oynamaz', sap < 0.05, sap.toFixed(3) + ' m')
  }
  if (process.env.KOPMA) { // kamyona binen, salondaki bir eşyayı kamyondan dönüştürür
    const h = (await Promise.all(T.map(t => t.de('__o.hakem!=null')))).indexOf(true), k = h == 1 ? 0 : 1, no = await T[k].de('__o.ben.no'), gor = t => t.de('__o.el.L.map(e=>e.gor).join()')
    await T[h].de(`(()=>{ const o=__o.el, s=o.saklananlar[${no}]; s.durum='kamyonda'; s.esya.kamyonda=true; s.esya.x=0; s.esya.z=8.6; s.esya.y=.967; s.zarT=0; s.karar=60; o.sure=90; o.bildir({t:'yuklendi',e:s.esya,sira:1}) })()`)
    await T[k].bekle(`__o.ben.durum=='kamyonda'&&__o.kam.bakis=='izle'&&!document.querySelector('#bZar').classList.contains('yok')&&document.querySelector('#bZip').classList.contains('yok')`, SABIR); const once = await gor(T[h]); if (process.env.FOTO) await T[k].foto(process.env.FOTO + '-kamyon.jpg')
    await T[k].de(`document.querySelector('#bZar').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await uyu(900); const [x, y] = [await gor(T[h]), await gor(T[k])]; say('kamyondan zar iki cihazda da aynı eşyayı dönüştürdü', x != once && x == y)
    // bacadan geri sızar: iki cihazda da aynı yeni eşya, aynı yerde; puanı cebinde durur
    const nerede = t => t.de(`(()=>{ const s=__o.el.saklananlar[${no}], e=s.esya; return [s.durum,e.gor,+e.x.toFixed(2),+e.y.toFixed(2),+e.z.toFixed(2),s.sefer,e.kamyonda] })()`)
    await T[h].de(`(()=>{ const o=__o.el, s=o.saklananlar[${no}]; s.sefer=1; s.karar=60; o.nakBot=null; o.nak.is=null; o.sure=90; for(const l of o.liste.slice(0,4)) l.tamam=false; for(const e of o.L) if(e.serbest&&e.kacak<0&&Math.hypot(e.x-1.35,e.z+1.9)<1){ e.x=-3.2; e.z=2.4; e.y=0 } })()`); await uyu(300)
    await T[k].de(`(()=>{ __o.ben.bot=null; document.querySelector('#geriB').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})) })()`); await T[k].bekle(`__o.ben.durum=='serbest'&&__o.kam.bakis=='sak'`, SABIR); await uyu(1600)
    const [g1, g2] = [await nerede(T[h]), await nerede(T[k])]; say('bacadan geri sızan iki cihazda da aynı eşya, aynı yerde', g1[0] == 'serbest' && g1[1] == g2[1] && !g1[6] && !g2[6] && g1[5] == 1 && g2[5] == 1 && Math.hypot(g1[2] - g2[2], g1[3] - g2[3], g1[4] - g2[4]) < 0.6 && g2[4] < 3, g1.join(' ') + ' / ' + g2.join(' '))
    await T[h].de(`(()=>{ const s=__o.el.saklananlar[${no}]; s.durum='serbest'; s.esya.kamyonda=false; s.esya.x=0; s.esya.z=1; s.esya.y=0 })()`); await uyu(300)
  }
  if (process.env.KOPMA) { // yakalanan oyuncu kedi olur; koparsa kedi kendi başına gezer, dönünce yeniden onun olur
    const h = (await Promise.all(T.map(t => t.de('__o.hakem!=null')))).indexOf(true), k = h == 1 ? 0 : 1
    await T[k].bekle('__o.ben!=null'); const no = await T[k].de('__o.ben.no'); await T[h].de(`__o.el.nakBot=null; __o.el.nak.is=null; __o.el.kediOl(__o.el.saklananlar[${no}]); (()=>{ const i=__o.el.kediler.findIndex(k=>k.sahip==${no}); __o.el.saklananlar[${no}].durum='yakalandi'; __o.el.bildir({t:'kedi',s:__o.el.saklananlar[${no}],kedi:i}) })()`)
    await T[h].de(`for(const e of __o.el.L) if(e.serbest&&e.kacak<0){ e.x=-3.2; e.z=2.4; e.y=0 }`) // kedinin yolu boş olsun
    await T[k].bekle(`__o.kam.bakis=='kedi'`, SABIR); const yer = () => T[h].de(`(()=>{ const k=__o.el.kediler.find(k=>k.sahip==${no}); return [k.x,k.z,!!k.uzak,!!k.bot] })()`), a0 = await T[k].de(`(()=>{ const q=__o.el.kediler.find(k=>k.sahip==${no}); q.x=1.3; q.z=1.2; q.y=0; __o.kam.yaw=Math.PI; __o.kam.serbest=9 })()`); void a0; await uyu(700); const a = await yer(); await T[k].tus('KeyW', 0.6); await uyu(500); const b = await yer(); say('kedi hakemde de yürüdü', b[2] && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.3, Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2) + ' m')
    await T[k].de(`(()=>{ const w=__o.bag.w; window.WebSocket=class{ constructor(){ this.readyState=3 } close(){} }; w.close() })()`); await T[h].bekle('__o.bag.kisiler.some(k=>!k.bagli)', SABIR); await uyu(200); const c = await yer(); say('sahibi kopan kedi kendi başına gezer', !c[2] && c[3])
    await T[k].ac(url + '&oda=' + kod); await T[k].bekle(`__o.mod=='el'&&__o.kam.bakis=='kedi'`, SABIR); const d = await yer(); say('dönünce kedi yine onun', d[2] && !d[3])
  }
  if (process.env.YARIM) { // el ortasında giren izler; nakliyeci sayfayı yenilerse el iptal olur, oda dağılmaz
    await T[0].de('__o.macBasla()'); await Promise.all(T.map(t => t.bekle(`__o.mod=='el'`))); await T[0].bekle('__o.hakem!=null'); await T[0].de('__o.el.hazirlik=.5'); await uyu(1500)
    const yeni = await tarayici({ en: 520, boy: 320 }); T.push(yeni); await yeni.ac(url + '&oda=' + kod); await yeni.bekle(`__o.mod=='el'&&__o.ben==null&&__o.kam.bakis=='izle'`, SABIR); say('el ortasında giren izliyor', true)
    await T[0].ac(url + '&oda=' + kod); const t0 = Date.now(); await Promise.all(T.map(t => t.bekle(`__o.mod=='acilis'&&!document.querySelector('#lobi').classList.contains('yok')`, SABIR))); say('nakliyeci yenileyince herkes lobiye döndü', (await T[1].de('__o.bag.kisiler.length')) == K + 1 && Date.now() - t0 < 5000, Date.now() - t0 + ' ms')
    const kur = (await Promise.all(T.map(t => t.de('__o.bag.kurucu')))).indexOf(true); await T[kur].de('__o.macBasla()'); await Promise.all(T.map(t => t.bekle(`__o.mod=='el'`))); say('yeni maç başladı', true)
    // aynı kimlikle ikinci sekme: oyun ona geçer, eskisi boşuna yeniden bağlanıp durmaz
    const kopya = await tarayici({ en: 520, boy: 320 }); await kopya.ac(url); await kopya.de(`sessionStorage.setItem('tg:kim','${await yeni.de(`sessionStorage.getItem('tg:kim')`)}')`); await kopya.ac(url + '&oda=' + kod); await yeni.bekle(`__o.mod=='acilis'&&__o.bag==null`, SABIR); await uyu(2500)
    say('çoğaltılan sekme oyunu devralır, eskisi durur', await yeni.de('__o.bag==null') && await kopya.de(`__o.mod=='el'&&__o.bag.w.readyState==1`)); kopya.kapat()
  }
  const H = T.flatMap((t, i) => t.hatalar.map(h => i + ': ' + h)); say('konsol temiz', !H.length, H.slice(0, 3).join('\n'))
} catch (e) {
  for (const [i, t] of T.entries()) console.log(i, await t.de(`JSON.stringify({mod:__o.mod,evre:__o.el?.evre,sure:__o.el?.sure,neden:__o.el?.sonuc?.neden,bakis:__o.kam.bakis,ben:__o.ben?.no,kediNo:__o.kediNo,tus:['bZar','bZip','karar','sakTus'].filter(i=>!document.getElementById(i).classList.contains('yok')).join(),S:__o.el?.saklananlar.map(s=>s.durum+' '+s.karar),hakem:!!__o.hakem,sessiz:__o.el?.sessiz})`).catch(h => h.message))
  say('beklenmeyen', false, e.message); console.log(T.flatMap((t, i) => t.hatalar.map(h => i + ': ' + h)).slice(0, 4).join('\n')) }
for (const t of T) t.kapat()
process.exit(kontrol.every(Boolean) ? 0 : 1)
