"""Eşya -> hafif ağ + tek doku takımı + yer gölgesi -> cikti/<ad>.glb  (./calis.sh pisir.py ad)"""
from kutuphane import *
from koltuk import koltuk
import esyalar, sys, time
C=os.path.join(K,'cikti')
def uv_ac(o,ad='uvb',aci=62,pay=.004):
    u=o.data.uv_layers.new(name=ad); o.data.uv_layers.active=u; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(aci),island_margin=pay,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
def resim(ad,n,renkli=False,yuzer=False):
    im=bpy.data.images.new(ad,n,n,alpha=False,float_buffer=yuzer); im.colorspace_settings.name='sRGB' if renkli else 'Non-Color'; return im
def oku(im): p=np.empty(im.size[0]*im.size[1]*4,f32); im.pixels.foreach_get(p); return p.reshape(im.size[1],im.size[0],4)
def yaz(ad,a,q=88,bicim='WEBP'):
    h,w=a.shape[:2]; A=np.ones((h,w,4),f32); A[...,:a.shape[2]]=a; im=bpy.data.images.new(ad,w,h,alpha=a.shape[2]==4); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.clip(A,0,1).ravel()); im.filepath_raw=os.path.join(C,ad); im.file_format=bicim
    s=bpy.context.scene; s.render.image_settings.file_format=bicim; s.render.image_settings.quality=q; s.render.image_settings.color_mode='RGBA' if a.shape[2]==4 else 'RGB'; s.view_settings.view_transform='Raw'; im.save_render(os.path.join(C,ad),scene=s); s.view_settings.view_transform='AgX'
def isinma(m,tur):
    """Malzemenin rengini / pürüz+metalini ışıma olarak dışarı verir (metalde de doğru renk alınsın diye)."""
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; ou=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]; e=nt.nodes.get('_isi') or nt.nodes.new('ShaderNodeEmission'); e.name='_isi'
    for l in list(e.inputs[0].links): nt.links.remove(l)
    if tur=='renk':
        i=b.inputs['Base Color']
        if i.links: nt.links.new(i.links[0].from_socket,e.inputs[0])
        else: e.inputs[0].default_value=i.default_value
    else: e.inputs[0].default_value=(0,b.inputs['Roughness'].default_value,b.inputs['Metallic'].default_value,1)
    nt.links.new(e.outputs[0],ou.inputs[0])
def geri(m): nt=m.node_tree; nt.links.new(nt.nodes['Principled BSDF'].outputs[0],[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
def pisir(ust,alt,ad,n=1024,ornek_ao=48,kafes=.012):
    """ust: yoğun ağ, alt: hafif ağ (uvb açık). ust==alt ise kendi üstüne pişirir."""
    s=bpy.context.scene; s.cycles.use_denoising=False; bk=s.render.bake; bk.margin=8; kendi=ust is alt; mu=[m for m in ust.data.materials if m]
    if not kendi: h=bpy.data.materials.new('hedef'); h.use_nodes=True; alt.data.materials.clear(); alt.data.materials.append(h); hm=[h]
    else: hm=mu
    def tur(tip,ad_,renkli=False,yuzer=False,ornek=4):
        im=resim(ad_,n,renkli,yuzer)
        for m in hm: t=m.node_tree.nodes.get('_h') or m.node_tree.nodes.new('ShaderNodeTexImage'); t.name='_h'; t.image=im; m.node_tree.nodes.active=t
        bpy.ops.object.select_all(action='DESELECT'); ust.select_set(True); alt.select_set(True); bpy.context.view_layer.objects.active=alt; s.cycles.samples=ornek
        bpy.ops.object.bake(type=tip,use_selected_to_active=not kendi,cage_extrusion=kafes,max_ray_distance=kafes*2.2,margin=8,use_clear=True); return oku(im)
    for m in mu: isinma(m,'renk')
    R=tur('EMIT','r',True)[...,:3]
    for m in mu: isinma(m,'orm')
    O=tur('EMIT','o')[...,:3]
    for m in mu: geri(m)
    A=tur('AO','a',ornek=ornek_ao)[...,:1]; N=None if kendi else tur('NORMAL','n')[...,:3]
    A=(A+np.roll(A,1,0)+np.roll(A,-1,0)+np.roll(A,1,1)+np.roll(A,-1,1))/5
    return R,np.concatenate([A,O[...,1:3]],-1),N
def srgbe(x): return np.where(x>.0031308,1.055*np.maximum(x,1e-9)**(1/2.4)-.055,12.92*x)
def yer_golgesi(o,ad,n=256,g=.30):
    """Eşyanın altındaki yumuşak temas gölgesi; plan görünüşünden pişer."""
    s=bpy.context.scene; b=[o.matrix_world@Vector(c) for c in o.bound_box]; x0,x1,y0,y1=min(v.x for v in b),max(v.x for v in b),min(v.y for v in b),max(v.y for v in b); kx,ky,cx,cy=(x1-x0)/2+g,(y1-y0)/2+g,(x0+x1)/2,(y0+y1)/2
    z=ag('yg',[(cx-kx,cy-ky,-.002),(cx+kx,cy-ky,-.002),(cx+kx,cy+ky,-.002),(cx-kx,cy+ky,-.002)],[(0,1,2,3)],None,True); u=z.data.uv_layers.new(name='u'); [setattr(u.data[i],'uv',k) for i,k in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    m=bpy.data.materials.new('ygm'); m.use_nodes=True; z.data.materials.append(m); im=resim('yg',n); t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im; m.node_tree.nodes.active=t
    if s.world is None: s.world=bpy.data.worlds.new('w')
    bpy.ops.object.select_all(action='DESELECT'); z.select_set(True); bpy.context.view_layer.objects.active=z; s.cycles.samples=160; a=0
    for uz,k_ in((.55,.80),(.10,1.0)):                                          # geniş yumuşak gölge + ayak diplerinde koyu temas
        s.world.light_settings.distance=uz; bpy.ops.object.bake(type='AO',margin=0); a=1-(1-a)*(1-k_*(1-oku(im)[...,0]))
    
    for _ in range(2): a=(a+np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/5
    e=np.minimum(np.minimum(np.arange(n),np.arange(n)[::-1])/6,1); a=np.clip((a-.02)*1.05,0,1)*e[:,None]*e[None]; yaz(ad+'-golge.webp',np.repeat(a[...,None],3,-1),80); bpy.data.objects.remove(z); return dict(gx=cx,gy=cy,gw=2*kx,gh=2*ky)
def disa(o,ad,**ek):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    for k,v in ek.pop('oz',{}).items(): o[k]=v
    bpy.ops.export_scene.gltf(filepath=os.path.join(C,ad+'.glb'),export_format='GLB',use_selection=True,export_extras=True,export_materials='EXPORT',export_yup=True,**ek)
def sadelestir(o,hedef):
    n=sum(len(p.vertices)-2 for p in o.data.polygons)
    if n>hedef: m=o.modifiers.new('d','DECIMATE'); m.ratio=hedef/n; bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d')
    return o
def kaydet(ad,R,O,N,nq=1024):                                                   # R zaten sRGB kodlu gelir (8 bit resim)
    kucult=lambda a:a.reshape(a.shape[0]//2,2,a.shape[1]//2,2,-1).mean((1,3)); yaz(ad+'-renk.webp',R,90); yaz(ad+'-orm.webp',kucult(O),82)
    if N is not None: yaz(ad+'-nor.webp',N,90)
SADE={'saat':11000,'sehpa':9500,'bitki':10500,'lambader':5200,'sifonyer':7000}
YUM={'berjer':lambda:koltuk('berjer',.92,kadife('sari','#c98a10','#eaae22'),birles=False),'berjer2':lambda:koltuk('berjer2',.92,kadife('mavi','#123a86','#2059b4'),birles=False),'kanepe':lambda:koltuk('kanepe',2.05,kadife('kirmizi','#7a1020','#a81f31'),2,False,.34,.13,birles=False)}
if __name__=='__main__':
    ad=sys.argv[-1]; t=time.time(); s=temizle()
    if ad in YUM:
        P=YUM[ad](); L=[]
        for p in P:
            if '-civi' in p.name: continue
            q=p.copy(); q.data=p.data.copy(); bpy.context.collection.objects.link(q); L.append(q)
        [q.data.uv_layers.remove(u) for q in L for u in list(q.data.uv_layers)]; ust=tekle('ust',P); alt=sadelestir(tekle(ad,L),11000 if ad=='kanepe' else 8000); uv_ac(alt); R,O,N=pisir(ust,alt,ad); ust.hide_render=True
    else:
        o=esyalar.HEPSI[ad]()
        if ad=='hali': alt=o; [setattr(alt.material_slots[i],'material',bpy.data.materials.new('w-'+alt.material_slots[i].material.name)) for i in range(len(alt.material_slots))]; u=o.data.uv_layers[0]; m=o.data; g=yer_golgesi; bpy.ops.object.select_all(action='DESELECT'); disa(alt,ad); print('BITTI',ad,len(m.polygons)); sys.exit()
        for u in list(o.data.uv_layers): o.data.uv_layers.remove(u)
        if ad in SADE: sadelestir(o,SADE[ad])
        alt=o; uv_ac(alt); R,O,N=pisir(o,alt,ad,1024 if ad in('saat','sifonyer','sehpa','bitki') else 512)
    kaydet(ad,R,O,N); oz=yer_golgesi(alt,ad); b=[Vector(c) for c in alt.bound_box]; oz.update(en=max(v.x for v in b)-min(v.x for v in b),derin=max(v.y for v in b)-min(v.y for v in b),boy=max(v.z for v in b))
    if ad!='lambader': alt.data.materials.clear(); alt.data.materials.append(bpy.data.materials.new(ad))
    else:                                                                       # abajur ayrı kalsın: ışıyor
        isi=[i for i,m in enumerate(alt.data.materials) if m.name=='abajur'][0]; ix=[int(p.material_index==isi) for p in alt.data.polygons]; alt.data.materials.clear(); [alt.data.materials.append(bpy.data.materials.new(k)) for k in(ad,'isikli')]; [setattr(p,'material_index',i) for p,i in zip(alt.data.polygons,ix)]
    disa(alt,ad,oz=oz); print('BITTI',ad,sum(len(p.vertices)-2 for p in alt.data.polygons),'ucgen',round(time.time()-t,1),'sn')
