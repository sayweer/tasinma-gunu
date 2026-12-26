// node test/goruntu.mjs : üç kalitede ve günün her hâlinde oda gerçekten çiziliyor mu (kararma, boş ekran, gölgelendirici hatası).
import { spawn } from 'node:child_process'
import path from 'node:path'
import { bosPort, tarayici, uyu } from './tarayici.mjs'

const PORT = await bosPort(), sunucu = spawn('node', ['sunucu.mjs', String(PORT)], { cwd: path.join(import.meta.dirname, '..'), stdio: 'ignore' })
let hepsi = true
const say = (ad, ok, ek = '') => { hepsi &&= ok; console.log(ok ? '  geçti ' : '  KALDI ', ad, ek) }
/** Çizilen karenin ortalama parlaklığı (0..255) ve renk çeşidi. */
const OLC = `(()=>{ const o=__o; o.R.render(o.S,o.K); const c=document.createElement('canvas'); c.width=96; c.height=54; const x=c.getContext('2d'); x.drawImage(document.querySelector('#c'),0,0,96,54); const d=x.getImageData(0,0,96,54).data, r=new Set(); let t=0; for(let i=0;i<d.length;i+=4){ t+=(d[i]*.3+d[i+1]*.59+d[i+2]*.11); r.add((d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4)) } return [t/(d.length/4),r.size] })()`
await uyu(300)
await Promise.all(['yuksek', 'orta', 'dusuk'].map(async k => {
  const t = await tarayici({ en: 640, boy: 360 })
  try {
    for (const gun of ['', 'zar', 'istila', 'gece']) {
      await t.ac(`http://127.0.0.1:${PORT}/?denetim&rol=sak&k=${k}&gun=${gun}`); await uyu(700)
      const [p, renk] = await t.de(OLC), [az, cok, cesit] = gun == 'gece' ? [6, 75, 25] : [55, 190, 60] // karanlıkta loş köşede renk çeşidi azalır
      say(`${k} ${gun || 'sade'}: oda çiziliyor`, p > az && p < cok && renk > cesit, `parlaklık ${p.toFixed(0)}, ${renk} renk`)
    }
    say(`${k}: konsol temiz`, !t.hatalar.length, t.hatalar[0] ?? '')
  } catch (e) { say(k, false, e.message) }
  t.kapat()
}))
sunucu.kill(); process.exit(hepsi ? 0 : 1)
