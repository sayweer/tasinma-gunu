"""Ev -> ışık haritası (güneşin kendisi hariç, yansıması dahil) + oda yansıma küresi + bahçe görüntüsü + ev.glb"""
from pisir import *
import ev as E
X0_=E.X0
t=time.time(); s=temizle(); N=2048 if '--son' in sys.argv else 1024; PRN=220 if '--son' in sys.argv else 64
def bahce(W=512,HH=512):
    X,Y=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,HH)); r=np.random.default_rng(5); c=lambda q:np.array(srgb(q)[:3]); R=c('#fff6e2')*np.ones((HH,W,1)); 
    for k,(b,col) in enumerate(((.62,'#cfe0b4'),(.50,'#b3cf8d'),(.36,'#94ba68'),(.16,'#b9d488'))):
        h=b+sum(r.uniform(.015,.05)*np.sin(X*r.uniform(4,22)+r.uniform(0,6)) for _ in range(5)); m=1/(1+np.exp((Y-h)*(26+k*6))); R=R*(1-m[...,None])+c(col)*m[...,None]
    for _ in range(150):
        a,b,q=r.uniform(0,1),r.uniform(.15,.72),r.uniform(.012,.05); g=.35*np.exp(-(((X-a)/q)**2+((Y-b)/q)**2)); R+=g[...,None]*(c('#fffbe0' if r.random()<.6 else '#7da855')-R)
    yaz('bahce.webp',srgbe(np.clip(R,0,1)),85)
bahce(); P=E.ev(); [malzeme('tas'+str(i),'#ffffff').__setitem__('olcek',.9) for i in range(8)]                 # taşın uv0'ı döşeme ölçekli olsun, renk köşe renginden
for o in P:
    if o.name.startswith('tablo'): u=o.data.uv_layers.new(name='uv0'); [setattr(u.data[i],'uv',k) for i,k in enumerate(((0,0),(1,0),(1,1),(0,1)))]
VK=[]                                                                        # gölge vekili: güneşi kesen az yüzeyli parçalar
for o in P:
    if o.name.split('.')[0] in('sol','on','arka','tavan','cd','cy','kayit','dik','perde','kiris') and not(o.name.startswith('dik') and o.location.x>X0_+.3): q=o.copy(); q.data=o.data.copy(); q.modifiers.clear(); bpy.context.collection.objects.link(q); VK.append(q)
vk=tekle('vekil',VK); vk.hide_render=True; vk.data.materials.clear(); vk.data.materials.append(bpy.data.materials.new('vekil')); [vk.data.uv_layers.remove(u) for u in list(vk.data.uv_layers)]
for o in P:                                                                 # yalnız uv0 kalsın (eğriler kendi katmanını getiriyor)
    for u in [u for u in o.data.uv_layers if u.name!='uv0']: o.data.uv_layers.remove(u)
ONEM={'zemin':1.15,'sol':1,'sag':1,'arka':1,'tavan':.55,'on':.08,'perde':.62,'tas':.62,'baca':.3,'hol-zemin':.7,'h1':.6,'h2':.6,'h3':.6,'h4':.4,'h5':.6,'kiris':.6,'raf':.7,'arka-kitap':.7,'k':.34,'ky':.34,'kb':.12,'kapi':.6,'profil':.7}
dg=bpy.context.evaluated_depsgraph_get()
for o in P:                                                                 # ışık haritasında yer payı: büyük ve göze gelen yüzey çok, ufak tefek az
    if o.modifiers: m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=m
    f=ONEM.get(o.name.split('.')[0],.5 if max(o.dimensions)>.5 else .28); q=o.data.attributes.new('onem','FLOAT','FACE'); q.data.foreach_set('value',np.full(len(o.data.polygons),f,f32))
e=tekle('ev',P); E.uvler(e); e.data.uv_layers.active=e.data.uv_layers['uv0']; uv_ac(e,'uv1',66,.0012)
on=np.empty(len(e.data.polygons),f32); e.data.attributes['onem'].data.foreach_get('value',on); ltt=np.empty(len(on),np.int32); e.data.polygons.foreach_get('loop_total',ltt); uu=np.empty(len(e.data.loops)*2,f32); L1=e.data.uv_layers['uv1']; L1.data.foreach_get('uv',uu); uu=uu.reshape(-1,2)*np.repeat(on,ltt)[:,None]; L1.data.foreach_set('uv',uu.ravel()); e.data.attributes.remove(e.data.attributes['onem']); e.data.uv_layers.active=e.data.uv_layers['uv1']
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=True,rotate_method='CARDINAL',scale=True,margin_method='FRACTION',margin=.0011,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT'); print('PAKET',round(time.time()-t,1),flush=True); print('EV',sum(len(p.vertices)-2 for p in e.data.polygons),round(time.time()-t,1),flush=True)
w=bpy.data.worlds.new('w'); s.world=w; bg=w.node_tree.nodes.get('Background'); bg.inputs[1].default_value=0
s.cycles.max_bounces=8; s.cycles.diffuse_bounces=6; s.cycles.sample_clamp_indirect=6; s.cycles.use_denoising=False
def pis(ad,filt,ornek):
    im=resim(ad,N,False,True)
    for m in e.data.materials: n=m.node_tree.nodes.get('_h') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name='_h'; n.image=im; um=m.node_tree.nodes.get('_u') or m.node_tree.nodes.new('ShaderNodeUVMap'); um.name='_u'; um.uv_map='uv1'; m.node_tree.links.new(um.outputs[0],n.inputs[0]); m.node_tree.nodes.active=n
    e.data.uv_layers.active=e.data.uv_layers['uv1']; bpy.ops.object.select_all(action='DESELECT'); e.select_set(True); bpy.context.view_layer.objects.active=e; s.cycles.samples=ornek; bpy.ops.object.bake(type='DIFFUSE',pass_filter=filt,margin=6,margin_type='EXTEND',use_clear=True); print('PISTI',ad,round(time.time()-t,1),flush=True); return im
L=E.isiklar(False,True); A=pis('gok',{'DIRECT','INDIRECT'},PRN); a=oku(A)[...,:3].copy()
for l in L: bpy.data.objects.remove(l)
G=E.isiklar(True,False); B=pis('gunes',{'INDIRECT'},PRN); top=a+oku(B)[...,:3]
def arindir(x):
    """Intel gürültü giderici, bileştirici üzerinden."""
    im=resim('ham',N,False,True); q=np.ones((N,N,4),f32); q[...,:3]=x; im.pixels.foreach_set(q.ravel()); im.filepath_raw=os.path.join(C,'_ham.exr'); im.file_format='OPEN_EXR'; im.save(); im=bpy.data.images.load(os.path.join(C,'_ham.exr')); s2=bpy.data.scenes.new('b'); s2.render.resolution_x=s2.render.resolution_y=N; s2.render.resolution_percentage=100; s2.camera=bpy.data.objects.new('kk',bpy.data.cameras.new('kk')); s2.collection.objects.link(s2.camera); s2.render.engine='BLENDER_EEVEE'
    g=bpy.data.node_groups.new('g','CompositorNodeTree'); g.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor'); i=g.nodes.new('CompositorNodeImage'); i.image=im; d=g.nodes.new('CompositorNodeDenoise'); o=g.nodes.new('NodeGroupOutput'); g.links.new(i.outputs[0],d.inputs[0]); g.links.new(d.outputs[0],o.inputs[0]); s2.compositing_node_group=g; s2.render.use_compositing=True; s2.render.image_settings.file_format='OPEN_EXR'; s2.render.image_settings.color_depth='32'; s2.render.filepath=os.path.join(C,'_temiz.exr'); bpy.ops.render.render(write_still=True,scene='b'); y=oku(bpy.data.images.load(os.path.join(C,'_temiz.exr')))[...,:3].copy(); assert abs(y.mean()/x.mean()-1)<.1,(y.mean(),x.mean()); return y
try: top=arindir(top); print('ARINDI')
except Exception as h: print('ARINDIRMA OLMADI',repr(h)[:300])
M=min(4.,float(np.percentile(top.max(-1),99.7))); print('ISIK tepe',M,'ort',float(top.mean()),flush=True); yaz('ev-isik.webp',srgbe(np.clip(top/M,0,1)),96)
# yansıma küresi: odanın ortasından
for l in E.isiklar(False,True): pass
cd=bpy.data.cameras.new('p'); cd.type='PANO'
try: cd.panorama_type='EQUIRECTANGULAR'
except Exception: cd.cycles.panorama_type='EQUIRECTANGULAR'
co=bpy.data.objects.new('p',cd); bpy.context.collection.objects.link(co); co.location=(.2,-.3,1.25); co.rotation_euler=(math.radians(90),0,math.radians(-90)); s.camera=co; bg.inputs[0].default_value=(.9,1,.86,1); bg.inputs[1].default_value=2.2; e.data.uv_layers.active=e.data.uv_layers['uv0']
s.render.resolution_x,s.render.resolution_y=512,256; s.cycles.samples=160; s.cycles.use_denoising=True; s.render.image_settings.file_format='HDR'; s.render.filepath=os.path.join(C,'oda.hdr'); bpy.ops.render.render(write_still=True); print('KURE',round(time.time()-t,1),flush=True)
# malzemeleri web gruplarına indir
KALAN=('zemin-ahsap','duvar','ev-ahsap','tablo0','tablo1'); KALAN=KALAN; at=e.data.color_attributes.new('renk','BYTE_COLOR','CORNER'); ren=np.ones((len(e.data.loops),4),f32); gr={}; ad_=[]
for i,m in enumerate(e.data.materials):
    b=m.node_tree.nodes['Principled BSDF']; k=m.name if m.name in KALAN else 'isikli' if m.name=='abajur' else 'kor' if m.name=='kor' else 'tas' if m.name.startswith('tas') or m.name=='harc' else 'metal' if b.inputs['Metallic'].default_value>.5 else 'parlak' if b.inputs['Roughness'].default_value<.5 else 'mat'
    if k not in ad_: ad_.append(k)
    gr[i]=(ad_.index(k),np.array(b.inputs['Base Color'].default_value) if m.name not in KALAN else np.ones(4))
ix=np.empty(len(e.data.polygons),np.int32); e.data.polygons.foreach_get('material_index',ix); ls=np.empty(len(ix),np.int32); e.data.polygons.foreach_get('loop_start',ls); lt=np.empty(len(ix),np.int32); e.data.polygons.foreach_get('loop_total',lt)
for i,(g,c) in gr.items():
    for a,b in zip(ls[ix==i],lt[ix==i]): ren[a:a+b]=c
at.data.foreach_set('color',ren.ravel()); e.data.color_attributes.active_color=at; yi=np.array([gr[i][0] for i in ix],np.int32); e.data.materials.clear(); [e.data.materials.append(bpy.data.materials.new(k)) for k in ad_]; e.data.polygons.foreach_set('material_index',yi)
vk.hide_render=False; disa(vk,'vekil'); disa(e,'ev',oz=dict(isikM=M),export_vertex_color='ACTIVE',export_all_vertex_colors=True)
for a,b in(('zemin.png','zemin.webp'),('duvar.png','duvar.webp'),('ev-ahsap.png','ev-ahsap.webp'),('hali.png','hali-renk.webp'),('tablo0.png','tablo0.webp'),('tablo1.png','tablo1.webp')):
    im=bpy.data.images.load(os.path.join(DOKU,a)); im.colorspace_settings.name='Non-Color'; yaz(b,oku(im)[...,:3],88)
for a,b in(('laminate_floor_02_nor_gl.jpg','zemin-nor.webp'),('laminate_floor_02_rough.jpg','zemin-puruz.webp'),('beige_wall_001_nor_gl.jpg','duvar-nor.webp')):
    im=bpy.data.images.load(os.path.join(DOKU,a)); im.colorspace_settings.name='Non-Color'; yaz(b,oku(im)[...,:3],86)
print('BITTI ev',ad_,round(time.time()-t,1))
