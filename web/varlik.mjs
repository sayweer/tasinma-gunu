// blender/cikti -> web/public/v : ağları sıkıştırır (meshopt), dokuları kopyalar
import { NodeIO, PropertyType } from '@gltf-transform/core'; import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { dedup, prune, weld, reorder, quantize } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'
import fs from 'node:fs'; import path from 'node:path'
const G='../blender/cikti', C='public/v'; fs.mkdirSync(C,{recursive:true}); await MeshoptEncoder.ready; await MeshoptDecoder.ready
const io=new NodeIO().registerExtensions([EXTMeshoptCompression,KHRMeshQuantization]).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}); let top=0
for(const f of fs.readdirSync(G)){ if(f.startsWith('_')) continue; const a=path.join(G,f),b=path.join(C,f)
  if(f.endsWith('.glb')){ const d=await io.read(a); await d.transform(dedup({propertyTypes:[PropertyType.ACCESSOR,PropertyType.TEXTURE]}),weld(),reorder({encoder:MeshoptEncoder}),quantize({quantizePosition:16,quantizeTexcoord:16,quantizeNormal:10,quantizeColor:8,quantizeWeight:8}),prune({keepAttributes:true,keepExtras:true})); d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE}); await io.write(b,d) }
  else fs.copyFileSync(a,b); const s=fs.statSync(b).size; top+=s; if(s>150e3) console.log(f,(s/1024|0)+' KB') }
console.log('TOPLAM',(top/1048576).toFixed(2),'MB')
