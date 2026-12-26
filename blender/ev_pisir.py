"""Ev -> içerinin ışık haritası (canlı güneş hariç, yansıması dahil) + dışarının ışık haritası (güneş dahil) + yansıma küresi + ev.glb, dis.glb, vekil.glb
./calis.sh ev_pisir.py [--son]"""
from pisir import *
import ev as E, disari as DI
SON='--son' in sys.argv; N=2048 if SON else 1024; ORN=100 if SON else 56; t=time.time(); s=temizle()
KALAN=('zemin-ahsap','duvar','ev-ahsap','tablo0','tablo1','tablo2','tablo3')
PAY={'zemin':1.15,'sol':1,'sag':.9,'arka':1,'on':.85,'tavan':.5,'perde':.62,'tas':.66,'baca':.3,'hol-zemin':.7,'h1':.6,'h2':.6,'h3':.6,'h4':.4,'h5':.6,'kiris':.55,'raf':.7,'k':.34,'ky':.34,'kb':.12,'kapi':.6,'profil':.7,'lam':.8,'pan':.6,'pan2':.62,'kanat':.6,'mont':.5,
 'cimen':.10,'yol':.22,'cali':.30,'kt':.3,'kic':1,'kus':.7,'kon':.8,'kya':.8,'kapk':.8,'rampa':.9,'kabin':.35,'cat':.3,'top':.35}
def uygula(P):
    dg=bpy.context.evaluated_depsgraph_get()
    for o in P:
        if o.modifiers: m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=m
        for u in [u for u in o.data.uv_layers if u.name!='uv0']: o.data.uv_layers.remove(u)
        n=len(o.data.polygons); f=PAY.get(o.name.split('.')[0],.5 if max(o.dimensions)>.5 else .28)
        for ad,tip,d in(('pay','FLOAT',np.full(n,f,f32)),('onde','INT',np.full(n,int(o.get('on',0)),np.int32))): q=o.data.attributes.new(ad,tip,'FACE'); q.data.foreach_set('value',d)
def isik_uv(e,pay=.0011):
    """uv1: önem payına göre ölçeklenip yeniden paketlenen ışık haritası."""
    e.data.uv_layers.active=e.data.uv_layers['uv0']; uv_ac(e,'uv1',66,.0012); m=e.data; on=np.empty(len(m.polygons),f32); m.attributes['pay'].data.foreach_get('value',on); lt=np.empty(len(on),np.int32); m.polygons.foreach_get('loop_total',lt); u=np.empty(len(m.loops)*2,f32); L=m.uv_layers['uv1']; L.data.foreach_get('uv',u); u=u.reshape(-1,2)*np.repeat(on,lt)[:,None]; L.data.foreach_set('uv',u.ravel()); m.attributes.remove(m.attributes['pay']); m.uv_layers.active=m.uv_layers['uv1']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,margin_method='FRACTION',margin=pay,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
def pis(e,ad,filt,n,ornek):
    im=resim(ad,n,False,True)
    for m in e.data.materials: k=m.node_tree.nodes.get('_h') or m.node_tree.nodes.new('ShaderNodeTexImage'); k.name='_h'; k.image=im; um=m.node_tree.nodes.get('_u') or m.node_tree.nodes.new('ShaderNodeUVMap'); um.name='_u'; um.uv_map='uv1'; m.node_tree.links.new(um.outputs[0],k.inputs[0]); m.node_tree.nodes.active=k
    e.data.uv_layers.active=e.data.uv_layers['uv1']; bpy.ops.object.select_all(action='DESELECT'); e.select_set(True); bpy.context.view_layer.objects.active=e; s.cycles.samples=ornek; bpy.ops.object.bake(type='DIFFUSE',pass_filter=filt,margin=6,margin_type='EXTEND',use_clear=True); print('PISTI',ad,round(time.time()-t,1),flush=True); y=oku(im)[...,:3].copy(); bpy.data.images.remove(im); return y
def arindir(x,ad):
    """Intel gürültü giderici, bileştirici üzerinden."""
    n=x.shape[0]; h,c=os.path.join(C,f'_{ad}h.exr'),os.path.join(C,f'_{ad}t.exr'); im=resim('ham',n,False,True); q=np.ones((n,n,4),f32); q[...,:3]=x; im.pixels.foreach_set(q.ravel()); im.filepath_raw=h; im.file_format='OPEN_EXR'; im.save(); bpy.data.images.remove(im); im=bpy.data.images.load(h); s2=bpy.data.scenes.new('b'+ad); s2.render.resolution_x=s2.render.resolution_y=n; s2.render.resolution_percentage=100; k=bpy.data.objects.new('kk',bpy.data.cameras.new('kk')); s2.collection.objects.link(k); s2.camera=k; s2.render.engine='BLENDER_EEVEE'
    g=bpy.data.node_groups.new('g'+ad,'CompositorNodeTree'); g.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor'); i=g.nodes.new('CompositorNodeImage'); i.image=im; d=g.nodes.new('CompositorNodeDenoise'); o=g.nodes.new('NodeGroupOutput'); g.links.new(i.outputs[0],d.inputs[0]); g.links.new(d.outputs[0],o.inputs[0]); s2.compositing_node_group=g; s2.render.use_compositing=True; s2.render.image_settings.file_format='OPEN_EXR'; s2.render.image_settings.color_depth='32'; s2.render.filepath=c; bpy.ops.render.render(write_still=True,scene=s2.name); y=oku(bpy.data.images.load(c))[...,:3].copy(); assert abs(y.mean()/x.mean()-1)<.1,(y.mean(),x.mean()); return y
def kodla(x,ad,tavan):
    M=min(tavan,float(np.percentile(x.max(-1),99.8))); print('ISIK',ad,'tepe',round(M,3),'ort',round(float(x.mean()),3),flush=True); assert x.mean()>.05,'ışık haritası boş'; yaz(ad+'.webp',srgbe(np.clip(x/M,0,1)),96); return M
def grupla(e):
    """Düz renkli malzemeleri köşe rengine indirip az sayıda web malzemesinde toplar."""
    m0=e.data; at=m0.color_attributes.new('renk','BYTE_COLOR','CORNER'); ren=np.ones((len(m0.loops),4),f32); gr={}; ad_=[]
    for i,m in enumerate(m0.materials):
        b=m.node_tree.nodes['Principled BSDF']; k=m.name if m.name in KALAN else 'isikli' if m.name=='abajur' else 'kor' if m.name=='kor' else 'tas' if m.name in('harc',)+tuple('tas%d'%i for i in range(8)) else 'metal' if b.inputs['Metallic'].default_value>.5 else 'parlak' if b.inputs['Roughness'].default_value<.5 else 'mat'
        if k not in ad_: ad_.append(k)
        gr[i]=(ad_.index(k),np.array(b.inputs['Base Color'].default_value) if m.name not in KALAN else np.ones(4))
    z=len(m0.polygons); ix,ls,lt=(np.empty(z,np.int32) for _ in range(3)); m0.polygons.foreach_get('material_index',ix); m0.polygons.foreach_get('loop_start',ls); m0.polygons.foreach_get('loop_total',lt); tab=np.array([gr[i][1] for i in range(len(gr))],f32); ren=np.repeat(tab[ix],lt,0)
    at.data.foreach_set('color',ren.ravel()); m0.color_attributes.active_color=at; yi=np.array([gr[i][0] for i in range(len(gr))],np.int32)[ix]
    for m in list(m0.materials): m.name='eski-'+m.name
    m0.materials.clear(); [m0.materials.append(bpy.data.materials.new(k)) for k in ad_]; m0.polygons.foreach_set('material_index',yi); return ad_
def cikar(L,ad):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active=L[0]
    bpy.ops.export_scene.gltf(filepath=os.path.join(C,ad+'.glb'),export_format='GLB',use_selection=True,export_extras=True,export_materials='EXPORT',export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
def bahce(W=512,HH=512):
    X,Y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,HH)); r=np.random.default_rng(5); c=lambda q:np.array(srgb(q)[:3]); R=c('#fff6e2')*np.ones((HH,W,1))
    for k,(b,col) in enumerate(((.62,'#cfe0b4'),(.50,'#b3cf8d'),(.36,'#94ba68'),(.16,'#b9d488'))): h=b+sum(r.uniform(.015,.05)*np.sin(2*math.pi*X*r.integers(1,5)+r.uniform(0,6)) for _ in range(5)); m=1/(1+np.exp((Y-h)*(26+k*6))); R=R*(1-m[...,None])+c(col)*m[...,None]
    for _ in range(150): a,b,q=r.uniform(0,1),r.uniform(.15,.72),r.uniform(.012,.05); g=.35*np.exp(-(((X-a)/q)**2+((Y-b)/q)**2)); R+=g[...,None]*(c('#fffbe0' if r.random()<.6 else '#7da855')-R)
    yaz('bahce.webp',srgbe(np.clip(R,0,1)),85)
bahce(); P=E.ev(); [malzeme('tas'+str(i),'#ffffff').__setitem__('olcek',.9) for i in range(8)]
VK=[]                                                                           # gölge vekili: güneşi kesen az yüzeyli parçalar
for o in P:
    if o.name.split('.')[0] in('sol','arka','tavan','cd','cy','kayit','dik','perde','kiris') and not(o.name.startswith('dik') and o.location.x>E.X0+.3): q=o.copy(); q.data=o.data.copy(); q.modifiers.clear(); bpy.context.collection.objects.link(q); VK.append(q)
vk=tekle('vekil',VK); vk.hide_render=True; vk.data.materials.clear(); vk.data.materials.append(bpy.data.materials.new('vekil')); [vk.data.uv_layers.remove(u) for u in list(vk.data.uv_layers)]
for o in P:
    if o.name.startswith('tablo'): u=o.data.uv_layers.new(name='uv0'); [setattr(u.data[i],'uv',k) for i,k in enumerate(((0,0),(1,0),(1,1),(0,1)))]
uygula(P); e=tekle('ev',P); E.uvler(e); isik_uv(e); print('EV',sum(len(p.vertices)-2 for p in e.data.polygons),round(time.time()-t,1),flush=True)
w=bpy.data.worlds.new('w'); s.world=w; bg=w.node_tree.nodes.get('Background'); bg.inputs[1].default_value=0; s.cycles.max_bounces=8; s.cycles.diffuse_bounces=6; s.cycles.sample_clamp_indirect=6; s.cycles.use_denoising=False
L=E.isiklar(False,True); a=pis(e,'gok',{'DIRECT','INDIRECT'},N,ORN); [bpy.data.objects.remove(l) for l in L]
L=E.isiklar(True,False); a+=pis(e,'gunes',{'INDIRECT'},N,ORN); a=arindir(a,'ev'); M=kodla(a,'ev-isik',4.); a+=pis(e,'gunesd',{'DIRECT'},N,24 if SON else 12); MD=kodla(a,'ev-isik-d',6.)      # -d: zayıf telefon için güneş de haritada
# dışarısı: gökyüzü + güneş tamamen haritada
D=DI.kamyon()+DI.dis_zemin()+DI.cephe(E.BEY(),E.PIR()); uygula(D); [o.data.uv_layers.new(name='uv0') for o in D if 'uv0' not in o.data.uv_layers]; d=tekle('dis',D); isik_uv(d,.0016); bg.inputs[0].default_value=(.62,.80,1,1); bg.inputs[1].default_value=1.25; kl=bpy.data.lights.new('kasa-lamba','AREA'); kl.shape='RECTANGLE'; kl.size=1.5; kl.size_y=2.4; kl.energy=70; kl.color=(1,.80,.55); ko=bpy.data.objects.new('kasa-lamba',kl); bpy.context.collection.objects.link(ko); ko.location=(-.10,-7.9,3.12); b=pis(d,'dis',{'DIRECT','INDIRECT'},1024,ORN); bpy.data.objects.remove(ko);   # kasa lambası: kapanış sahnesi karanlıkta kalmasın
M2=kodla(arindir(b,'dis'),'dis-isik',7.)
# yansıma küresi: odanın ortasından
E.isiklar(False,True); cd=bpy.data.cameras.new('p'); cd.type='PANO'
try: cd.panorama_type='EQUIRECTANGULAR'
except Exception: cd.cycles.panorama_type='EQUIRECTANGULAR'
co=bpy.data.objects.new('p',cd); bpy.context.collection.objects.link(co); co.location=(.2,-.3,1.25); co.rotation_euler=(math.radians(90),0,math.radians(-90)); s.camera=co; bg.inputs[0].default_value=(.9,1,.92,1); bg.inputs[1].default_value=2.2; e.data.uv_layers.active=e.data.uv_layers['uv0']; vk.hide_render=True
s.render.resolution_x,s.render.resolution_y=512,256; s.cycles.samples=160; s.cycles.use_denoising=True; s.render.image_settings.file_format='HDR'; s.render.filepath=os.path.join(C,'oda.hdr'); bpy.ops.render.render(write_still=True); print('KURE',round(time.time()-t,1),flush=True)
ad1=grupla(e); ad2=grupla(d); vk.hide_render=False
# ön duvar ayrı düğüm: oda kamerasında gizlenebilsin
sec=np.empty(len(e.data.polygons),np.int32); e.data.attributes['onde'].data.foreach_get('value',sec); bpy.ops.object.select_all(action='DESELECT'); e.select_set(True); bpy.context.view_layer.objects.active=e; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_mode(type='FACE'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT'); e.data.polygons.foreach_set('select',sec.astype(bool)); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT'); on=[o for o in bpy.context.selected_objects if o is not e][0]; on.name='on'
e['isikM']=M; e['isikMD']=MD; d['isikM']=M2; cikar([e,on],'ev'); cikar([d],'dis'); disa(vk,'vekil')
for a,b in(('zemin.png','zemin.webp'),('duvar.png','duvar.webp'),('ev-ahsap.png','ev-ahsap.webp'),('hali.png','hali-renk.webp'),*((f'tablo{i}.png',f'tablo{i}.webp') for i in range(4))): im=bpy.data.images.load(os.path.join(DOKU,a)); im.colorspace_settings.name='Non-Color'; yaz(b,oku(im)[...,:3],88)
for a,b in(('laminate_floor_02_nor_gl.jpg','zemin-nor.webp'),('laminate_floor_02_rough.jpg','zemin-puruz.webp'),('beige_wall_001_nor_gl.jpg','duvar-nor.webp')): im=bpy.data.images.load(os.path.join(DOKU,a)); im.colorspace_settings.name='Non-Color'; yaz(b,oku(im)[...,:3],86)
print('BITTI ev',ad1,ad2,round(time.time()-t,1))
