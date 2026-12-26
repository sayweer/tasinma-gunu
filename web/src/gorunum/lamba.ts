// Nakliyecinin kafa lambası: elektrik kesildiğinde görünen huzme ve parıltı. Aydınlatma malzeme.js'teki gece çarpanındadır.
import * as T from 'three'
import { kis } from '../cekirdek/sayi.ts'
import { S, yan } from './dunya.js'
import { gece } from './malzeme.js'

const BOY = 3.4, ACI = 0.42
export class Lamba {
  private kok = new T.Group()
  private t = 0
  private yon = new T.Vector3()
  constructor() {
    const g = new T.ConeGeometry(Math.tan(ACI) * BOY, BOY, 40, 1, true).translate(0, -BOY / 2, 0).rotateX(-Math.PI / 2) // tepe başlangıçta, +Z'ye açılır
    const huzme = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'varying float z; varying vec3 n,v; void main(){ z=position.z; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }',
      fragmentShader: `varying float z; varying vec3 n,v; void main(){ float u=clamp(z/${BOY.toFixed(1)},0.,1.); gl_FragColor=vec4(vec3(1.,.88,.62)*pow(1.-u,2.2)*pow(abs(dot(n,v)),1.6)*.42,1.); }`,
    }))
    const parilti = new T.Mesh(new T.SphereGeometry(0.034, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(4, 3.6, 2.6) }))
    parilti.material.defines = { PARLAK: '1.' }
    huzme.renderOrder = 10; this.kok.add(huzme, parilti); this.kok.visible = false; S.add(this.kok); yan.gizle.push(huzme)
  }
  /** Lamba şapkanın önündedir; başın dönüşüyle birlikte bakar. */
  ciz(dt: number, n: { x: number; y: number; z: number; yon: number; comel: number }, bas: { don: number; egim: number }, acik: boolean): void {
    this.kok.visible = acik
    if (!acik) return
    this.t += dt
    const y = n.yon + kis(bas.don, -0.7, 0.7), e = -0.24 - bas.egim * 0.8, sn = Math.sin(y), cs = Math.cos(y)
    this.yon.set(sn * Math.cos(e), Math.sin(e), cs * Math.cos(e))
    this.kok.position.set(n.x + sn * 0.2, n.y + 1.7 - n.comel * 0.45, n.z + cs * 0.2); this.kok.lookAt(this.kok.position.x + this.yon.x, this.kok.position.y + this.yon.y, this.kok.position.z + this.yon.z)
    gece.set([this.kok.position.x, this.kok.position.y, this.kok.position.z, this.yon.x, this.yon.y, this.yon.z, 0.82 + 0.1 * Math.sin(this.t * 7.3) + 0.08 * Math.sin(this.t * 13.7)], 1)
  }
}
