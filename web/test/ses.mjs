// node test/ses.mjs : her sesin tepe ve en güçlü 10 ms'lik düzeyini (dB) ölçer; dinlemeden dengesiz ya da patlayan sesi bulmak için. Sınamaya dahil değildir.
import { oyunSunucusu, tarayici, uyu } from './tarayici.mjs'

const PORT = await oyunSunucusu(), t = await tarayici({ en: 300, boy: 200 })
// Çıkışa giden bağın arasına ölçer girer; ses.ts'in ikinci kazanç düğümü müziktir.
const KANCA = `(()=>{ const kaz=BaseAudioContext.prototype.createGain, bag=AudioNode.prototype.connect; window.__kaz=[]
  BaseAudioContext.prototype.createGain=function(){ const g=kaz.call(this); __kaz.push(g); return g }
  AudioNode.prototype.connect=function(d,...a){ if(!(d instanceof AudioDestinationNode)) return bag.call(this,d,...a); const o=window.__olcer=d.context.createAnalyser(); o.fftSize=32768; bag.call(this,o); return bag.call(o,d) } })()`
await t.y('Page.addScriptToEvaluateOnNewDocument', { source: KANCA }); await t.ac(`http://127.0.0.1:${PORT}/?denetim&k=dusuk&rol=sak`)
await t.y('Runtime.evaluate', { expression: `document.querySelector('#sesB').click(); document.querySelector('#sesB').click()`, userGesture: true })
await t.de(`__o.el.adim=()=>{}`); await uyu(1500)
const dB = x => (20 * Math.log10(x + 1e-6)).toFixed(1).padStart(7)
const olc = async (ad, ifade, ms = 430) => {
  await t.de(ifade); await uyu(ms)
  const [tepe, guc] = await t.de(`(()=>{ const a=new Float32Array(32768), w=Math.round(__olcer.context.sampleRate/100); __olcer.getFloatTimeDomainData(a); let p=0,s=0,en=0; a.forEach((v,i)=>{ p=Math.max(p,Math.abs(v)); s+=v*v; if(i%w==w-1){ en=Math.max(en,s/w); s=0 } }); return [p,Math.sqrt(en)] })()`)
  console.log(ad.padEnd(18), 'tepe', dB(tepe), ' güç', dB(guc)); await uyu(700)
}
await olc('müzik (elde)', '0'); await t.de('__kaz[1].disconnect()'); await uyu(700)
const ARG = { adim: '0,null', dustu: 'null,3', miril: 'null,4,150,false', slot: '3', gun: `'gece'`, yildiz: '1', tren: '3.4' }
for (const ad of await t.de(`Object.keys(__o.ses).filter(k=>k!='esya')`)) await olc(ad, `__o.ses['${ad}'](${ARG[ad] ?? 'null'})`, ad == 'tren' ? 1900 : 430)
for (const ad of await t.de(`[...new Set(Object.values(__o.TUR).map(t=>t.ses))]`)) await olc('eşya: ' + ad, `__o.ses.esya('${ad}',null)`, 620)
t.kapat(); process.exit(0)
