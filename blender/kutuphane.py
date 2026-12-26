"""Ortak araçlar: uzaklık alanıyla (SDF) yontma, ahşap parçalar, malzemeler, önizleme. Birim metre, Z yukarı, eşyaların önü -Y."""
import bpy, math, os, numpy as np, openvdb
from mathutils import Vector, Matrix
K=os.path.dirname(os.path.abspath(__file__)); DOKU=os.path.join(K,'doku')
f32=np.float32
def temizle():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    import addon_utils; addon_utils.enable('cycles',default_set=True)
    s.render.engine='CYCLES'; p=bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type='METAL'; p.get_devices()
    for d in p.devices: d.use=d.type=='METAL'
    s.cycles.device='GPU'; return s
# ---------- uzaklık alanı ----------
def L2(*a): return np.sqrt(sum(x*x for x in a))
def tasi(p,x=0,y=0,z=0): return (p[0]-x,p[1]-y,p[2]-z)
def don(p,eksen,der):
    a=math.radians(-der); c,s=f32(math.cos(a)),f32(math.sin(a)); x,y,z=p
    if eksen=='x': return (x,c*y-s*z,s*y+c*z)
    if eksen=='y': return (c*x+s*z,y,-s*x+c*z)
    return (c*x-s*y,s*x+c*y,z)
def kure(p,m,r): q=tasi(p,*m); return L2(*q)-f32(r)
def elips(p,m,r):
    q=tasi(p,*m); k0=L2(*(q[i]/f32(r[i]) for i in range(3))); k1=L2(*(q[i]/f32(r[i]**2) for i in range(3)))
    return k0*(k0-1)/np.maximum(k1,f32(1e-6))
def kutu(p,m,h,r=.02):
    q=tasi(p,*m); d=[np.abs(q[i])-f32(h[i]-r) for i in range(3)]
    return L2(*(np.maximum(x,0) for x in d))+np.minimum(np.maximum(np.maximum(d[0],d[1]),d[2]),0)-f32(r)
def kapsul(p,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=np.array(a,f32); b=np.array(b,f32); ab=b-a; L=float(ab@ab) or 1e-9
    t=np.clip(((p[0]-a[0])*ab[0]+(p[1]-a[1])*ab[1]+(p[2]-a[2])*ab[2])/f32(L),0,1)
    return L2(p[0]-a[0]-t*ab[0],p[1]-a[1]-t*ab[1],p[2]-a[2]-t*ab[2])-(f32(ra)+t*f32(rb-ra))
def silindir(p,m,r,h,eksen='z',yuv=.01):
    q=tasi(p,*m); i={'x':0,'y':1,'z':2}[eksen]; o=[q[j] for j in range(3) if j!=i]
    a=L2(*o)-f32(r-yuv); b=np.abs(q[i])-f32(h/2-yuv)
    return np.minimum(np.maximum(a,b),0)+L2(np.maximum(a,0),np.maximum(b,0))-f32(yuv)
def simit(p,m,R,r,eksen='z'):
    q=tasi(p,*m); i={'x':0,'y':1,'z':2}[eksen]; o=[q[j] for j in range(3) if j!=i]
    return L2(L2(*o)-f32(R),q[i])-f32(r)
def yb(a,b,k=.03):                                                            # yumuşak birleşim
    if k<=0: return np.minimum(a,b)
    h=np.maximum(f32(k)-np.abs(a-b),0)/f32(k); return np.minimum(a,b)-h*h*f32(k/4)
def yc(a,b,k=.02): return -yb(-a,b,k)                                         # a'dan b'yi çıkar
def yk(a,b,k=.02): return -yb(-a,-b,k)
def birlestir(ds,k=.03):
    d=ds[0]
    for e in ds[1:]: d=yb(d,e,k)
    return d
def yont(ad,f,alt,ust,vox=.006,mat=None):
    """f(p)->uzaklık; [alt,ust] kutusunda örnekler, yüzeyi ağ olarak döndürür."""
    alt=np.array(alt,float)-3*vox; n=[int(math.ceil((ust[i]+3*vox-alt[i])/vox)) for i in range(3)]
    p=np.meshgrid(*[(alt[i]+vox*np.arange(n[i])).astype(f32) for i in range(3)],indexing='ij')
    d=np.asarray(f(p),dtype=f32); g=openvdb.FloatGrid(1.0); g.copyFromArray(np.clip(d,-4*vox,4*vox)); g.background=4*vox
    v,q=g.convertToQuads(isovalue=0.0); v=np.asarray(v)*vox+alt; q=np.asarray(q)
    a,b,c=v[q[:,0]],v[q[:,1]],v[q[:,2]]
    if float((a*np.cross(b,c)).sum())<0: q=q[:,::-1]
    return ag(ad,v,q,mat)
def ag(ad,v,q,mat=None,duz=False):
    m=bpy.data.meshes.new(ad); m.from_pydata([],[],[]) ; v=np.asarray(v,f32); q=np.asarray(q)
    m.vertices.add(len(v)); m.vertices.foreach_set('co',v.ravel()); k=q.shape[1]
    m.loops.add(q.size); m.loops.foreach_set('vertex_index',q.ravel().astype(np.int32))
    m.polygons.add(len(q)); m.polygons.foreach_set('loop_start',np.arange(0,q.size,k,dtype=np.int32))
    m.update(calc_edges=True); m.validate(); m.polygons.foreach_set('use_smooth',np.full(len(m.polygons),not duz))
    o=bpy.data.objects.new(ad,m); bpy.context.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
# ---------- ahşap / sert parçalar ----------
def kutu_ag(ad,m,h,mat,pah=.012,seg=3,rot=(0,0,0)):
    x,y,z=h; v=[(sx*x,sy*y,sz*z) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    q=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=ag(ad,v,q,mat); o.location=m; o.rotation_euler=[math.radians(a) for a in rot]
    if pah>0:
        b=o.modifiers.new('pah','BEVEL'); b.width=min(pah,min(h)*.95); b.segments=seg; b.limit_method='NONE'; b.harden_normals=True
    return o
def torna(ad,prof,mat,m=(0,0,0),seg=28,yon=None):
    """prof: [(yarıçap,z)...] aşağıdan yukarı; tornalanmış parça."""
    n=len(prof); v=[]; q=[]
    for r,z in prof: v+=[(r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z) for i in range(seg)]
    for j in range(n-1): q+=[(j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i) for i in range(seg)]
    if sum((prof[i+1][1]-prof[i][1])*(prof[i+1][0]+prof[i][0]) for i in range(n-1))<0: q=[f[::-1] for f in q]     # yüz hep dışa baksın
    o=ag(ad,v,q,mat); o.location=m
    if yon is not None: o.rotation_mode='QUATERNION'; o.rotation_quaternion=Vector((0,0,1)).rotation_difference(Vector(yon))
    return o
def puruzsuz(pts,n=8):
    """Kontrol noktalarından yumuşak profil (Catmull-Rom)."""
    P=[np.array(p,float) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; c=[]
    for i in range(1,len(P)-2):
        a,b,d,e=P[i-1:i+3]
        for t in np.linspace(0,1,n,endpoint=False): c.append(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t**3))
    return [tuple(x) for x in c+[P[-2]]]
def boru(ad,pts,r,mat,seg=10,kapali=False,r_fn=None):
    cu=bpy.data.curves.new(ad,'CURVE'); cu.dimensions='3D'; s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=1 if r_fn is None else r_fn(i/(len(pts)-1))
    s.use_cyclic_u=kapali; cu.bevel_depth=r; cu.bevel_resolution=max(1,seg//4); cu.use_fill_caps=True
    o=bpy.data.objects.new(ad,cu); bpy.context.collection.objects.link(o); cu.materials.append(mat)
    dg=bpy.context.evaluated_depsgraph_get(); m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    m.polygons.foreach_set('use_smooth',np.ones(len(m.polygons),bool)); o=bpy.data.objects.new(ad,m); bpy.context.collection.objects.link(o); return o
# ---------- malzeme ----------
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
def malzeme(ad,renk,puruz=.5,metal=0,**k):
    m=bpy.data.materials.get(ad)
    if m: return m
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF'] if 'Principled BSDF' in m.node_tree.nodes else m.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Base Color'].default_value=srgb(renk) if isinstance(renk,str) else renk; b.inputs['Roughness'].default_value=puruz; b.inputs['Metallic'].default_value=metal
    if 'isik' in k: b.inputs['Emission Color'].default_value=srgb(renk); b.inputs['Emission Strength'].default_value=k['isik']
    return m
def _im(nt,dosya,renkli=True,olcek=1.,rot=(0,0,0)):
    tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(olcek,)*3; mp.inputs['Rotation'].default_value=[math.radians(a) for a in rot]
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(DOKU,dosya),check_existing=True); t.projection='BOX'; t.projection_blend=.25
    if not renkli: t.image.colorspace_settings.name='Non-Color'
    nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],t.inputs[0]); return t
def ahsap(ad,koyu,acik,rot=(0,0,0),olcek=.9,puruz=.42):
    """Ceviz dokusunun açık-koyusu iki renge yayılır; renk bizim, damar gerçek."""
    m=bpy.data.materials.get(ad)
    if m: return m
    m=malzeme(ad,'#885533',puruz); nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=_im(nt,'walnut_veneer_02_diffuse.jpg',True,olcek,rot)
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.10; r.color_ramp.elements[1].position=.46; r.color_ramp.elements[0].color=srgb(koyu); r.color_ramp.elements[1].color=srgb(acik)
    nt.links.new(t.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); return m
def kadife(ad,koyu,acik):
    """Kadife: tüy yönü lekeleri + ince doku."""
    m=bpy.data.materials.get(ad)
    if m: return m
    m=malzeme(ad,acik,.82); nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord')
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=3.2; n.inputs['Detail'].default_value=2; n.inputs['Roughness'].default_value=.62; nt.links.new(tc.outputs['Object'],n.inputs[0])
    r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.66; r.color_ramp.elements[0].color=srgb(koyu); r.color_ramp.elements[1].color=srgb(acik)
    nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    if 'Sheen Weight' in b.inputs: b.inputs['Sheen Weight'].default_value=.6; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Sheen Tint'].default_value=srgb(acik)
    return m
# ---------- birleştirme ve önizleme ----------
def tekle(ad,objs):
    dg=bpy.context.evaluated_depsgraph_get()
    for o in objs:
        if o.modifiers:
            m=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=m
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=ad; return o
def kare(yol,kam,hedef,mercek=50,boy=(900,700),ornek=48,zemin=True,dunya=.9,gunes=3.2):
    s=bpy.context.scene; c=bpy.data.cameras.new('k'); c.lens=mercek; co=bpy.data.objects.new('k',c); bpy.context.collection.objects.link(co); co.location=kam
    co.rotation_euler=(Vector(hedef)-Vector(kam)).to_track_quat('-Z','Y').to_euler(); s.camera=co
    gec=[co]
    if zemin:
        z=ag('zemin',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],malzeme('oniz-zemin','#b9a994',.7)); gec.append(z)
    if gunes: l=bpy.data.lights.new('g','SUN'); l.energy=gunes; l.angle=.06; l.color=(1,.9,.75); lo=bpy.data.objects.new('g',l); lo.rotation_euler=(math.radians(48),0,math.radians(-42)); bpy.context.collection.objects.link(lo); gec.append(lo)
    if s.world is None:
        w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.75,.82,1,1); bg.inputs[1].default_value=dunya
    s.render.resolution_x,s.render.resolution_y=boy; s.cycles.samples=ornek; s.cycles.use_denoising=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.filepath=yol; s.render.image_settings.file_format='JPEG' if yol.endswith('jpg') else 'PNG'; bpy.ops.render.render(write_still=True)
    for o in gec: bpy.data.objects.remove(o)
