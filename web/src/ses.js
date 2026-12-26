// Bütün sesler kodla üretilir; dosya inmez. İlk dokunuşta açılır.
let c=null,ana=null,gur=null; export let acik=true
export function sesAc(){ if(!c){ try{ c=new (window.AudioContext||window.webkitAudioContext)(); ana=c.createGain(); ana.gain.value=.55; const s=c.createDynamicsCompressor(); ana.connect(s).connect(c.destination); gur=c.createBuffer(1,c.sampleRate,c.sampleRate); const d=gur.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1 }catch{ return } } if(c.state!='running') c.resume().catch(()=>{}) }
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&c&&c.state!='running') c.resume().catch(()=>{}) })
export function sesDegis(){ acik=!acik; if(ana) ana.gain.value=acik?.55:0; return acik }
const zarf=(g,t,a,p,s)=>{ g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(p,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+s) }
function ton(f0,f1,s,p=.2,tip='sine',ge=0){ if(!c||!acik) return; const t=c.currentTime+ge,o=c.createOscillator(),g=c.createGain(); o.type=tip; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+s); zarf(g,t,.006,p,s); o.connect(g).connect(ana); o.start(t); o.stop(t+s+.02) }
function hisir(f,q,s,p=.2,ge=0,f1){ if(!c||!acik) return; const t=c.currentTime+ge,n=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(); n.buffer=gur; b.type='bandpass'; b.frequency.setValueAtTime(f,t); if(f1) b.frequency.exponentialRampToValueAtTime(f1,t+s); b.Q.value=q; zarf(g,t,.004,p,s); n.connect(b).connect(g).connect(ana); n.start(t,Math.random()*.5); n.stop(t+s+.02) }
export const ses={
  adim:(agir,uz=1)=>{ const p=(agir>.5?.16:.09)*uz; ton(agir>.5?105:140,60,.09,p); hisir(900+Math.random()*500,1.2,.05,p*.6) },
  tikir:(uz=1)=>{ hisir(2300+Math.random()*900,5,.045,.16*uz); ton(420+Math.random()*120,260,.05,.06*uz,'triangle') },
  kaldir:()=>{ ton(150,215,.22,.10,'sawtooth'); hisir(500,1,.25,.10,.05,900) }, indir:()=>{ ton(120,48,.20,.34); hisir(420,.8,.14,.22) },
  salla:()=>{ for(let i=0;i<5;i++){ ton(330+i*22,250,.07,.09*(1-i*.15),'triangle',i*.105); hisir(1500,4,.05,.12*(1-i*.15),i*.105) } },
  yalpa:()=>{ ton(260,190,.13,.10,'triangle',.02); hisir(1200,3,.07,.09,.03) },
  civi:()=>{ hisir(2600,.7,.10,.6); ton(240,55,.16,.5,'square'); ton(1900,1500,.05,.12,'triangle',.03) }, kir:()=>{ for(let i=0;i<5;i++) hisir(700+Math.random()*2200,2.5,.10,.30,.02+i*.035); ton(170,55,.25,.3) },
  puf:()=>hisir(700,.7,.26,.25,0,2600), teslim:()=>{ ton(523,523,.12,.14,'triangle'); ton(784,784,.18,.14,'triangle',.09) }, ret:()=>ton(200,150,.2,.16,'square'),
  yakala:()=>{ [392,523,659,784].forEach((f,i)=>ton(f,f,.2,.16,'triangle',i*.08)) }, kazan:()=>{ [523,659,784,1047,784,1047].forEach((f,i)=>ton(f,f,.24,.16,'triangle',i*.12)) }, kaybet:()=>{ [392,349,311,262].forEach((f,i)=>ton(f,f*.98,.3,.15,'triangle',i*.17)) },
  tik:()=>ton(1100,1000,.04,.07,'square'), ka:()=>{ ton(90,38,.5,.4); hisir(260,.8,.4,.3) }, motor:()=>{ for(let i=0;i<16;i++) ton(62+i*1.5,48,.12,.22,'sawtooth',i*.10) } }
export const titret=m=>{ try{ navigator.vibrate&&navigator.userActivation?.hasBeenActive&&navigator.vibrate(m) }catch{} }
