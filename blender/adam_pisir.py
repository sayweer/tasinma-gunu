"""Nakliyeci -> iskelet + ağırlıklar + hafif ağ. Kemik ağırlıkları parça parça hesaplanır, ayna taraf ada göre (.p = +x, .n = -x)."""
from pisir import *
from karakter import nakliyeci,E_,govde_sdf,kol_sdf
KE=[('kalca','kalca','bel',None),('bel','bel','gogus','kalca'),('gogus','gogus','boyun','bel'),('bas','boyun','tepe','gogus')]
YA=[('ustkol','omuz','dirsek','gogus'),('onkol','dirsek','bilek','ustkol'),('el','bilek','el','onkol'),('uyluk','kbas','diz','kalca'),('baldir','diz','ayak','uyluk'),('ayak','ayak','parmak','baldir')]
yum=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def boyunca(v,a,b): a,b=np.array(E_[a]),np.array(E_[b]); d=b-a; return ((v-a)@d)/(d@d)
def agirlik(ad,v):
    n=len(v); w={}; z=v[:,2]; sx=np.where(v[:,0]>=0,1,-1); a=np.abs(v)*np.array([1,0,0])+v*np.array([0,1,1]); one=np.ones(n)
    def yan(k,x): w[k+'.p']=np.where(sx>0,x,0); w[k+'.n']=np.where(sx<0,x,0)
    def govde(c): u=yum(.88,1.0,z); g=yum(1.02,1.16,z); w['kalca']=c*(1-u); w['bel']=c*u*(1-g); w['gogus']=c*g
    if ad in('kafa',): h=yum(1.31,1.395,z); w['bas']=h; w['gogus']=1-h
    elif ad in('goz','isilti'): yan('goz',one)
    elif ad=='kas': yan('kas',one)
    elif ad in('sakal','biyik','kep','kep-on','siper','sac','kep-dugme'): w['bas']=one
    elif ad=='gomlek':
        t=boyunca(a,'omuz','dirsek'); q=tuple(v.T.astype(f32)); k=yum(-.42,.30,t)*yum(-.012,.045,govde_sdf(q)-kol_sdf(q));   # gövde yanı değil, gerçekten kola yakın olan yüzey kola bağlanır
        d=yum(-.20,.20,boyunca(a,'dirsek','bilek')); govde(1-k); yan('ustkol',k*(1-d)); yan('onkol',k*d)
    elif ad=='manset': yan('onkol',one)
    elif ad=='eldiven': e=yum(-.18,.16,boyunca(a,'bilek','el')*.2); yan('onkol',1-e); yan('el',e)
    elif ad in('yelek','serit'):
        k=.38*yum(.165,.25,a[:,0])*yum(1.12,1.26,z); govde(1-k); yan('ustkol',k)
    elif ad=='kot':
        t=boyunca(a,'kbas','diz'); k=yum(-.16,.26,t); d=yum(-.17,.17,boyunca(a,'diz','ayak')); w['kalca']=1-k; yan('uyluk',k*(1-d)); yan('baldir',k*d)
    elif ad in('bot','taban','bagcik'): b=yum(.115,.185,z) if ad=='bot' else 0*one; yan('ayak',1-b); yan('baldir',b)
    else: w['kalca']=one
    return w
YUZ=('goz','isilti','kas')
def ucgen_maske(o,n,pay=3):
    """yuz=1 işaretli yüzlerin doku üzerindeki yeri (n x n, alttan üste)."""
    M=np.zeros((n,n),bool); uv=o.data.uv_layers.active.data; at=o.data.attributes['yuz'].data
    for f in o.data.polygons:
        if at[f.index].value!=1: continue
        q=np.array([uv[i].uv for i in f.loop_indices])*n
        for i in range(1,len(q)-1):
            a,b,c=q[0],q[i],q[i+1]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-pay; x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+pay; X,Y=np.meshgrid(np.arange(max(0,x0),min(n,x1))+.5,np.arange(max(0,y0),min(n,y1))+.5); d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            if abs(d)<1e-9 or not X.size: continue
            sg=np.sign(d); ok=np.ones(X.shape,bool)
            for p,r in((a,b),(b,c),(c,a)): ok&=sg*((r[0]-p[0])*(Y-p[1])-(r[1]-p[1])*(X-p[0]))/(np.hypot(*(r-p))+1e-9)>-pay
            M[max(0,y0):max(0,y0)+X.shape[0],max(0,x0):max(0,x0)+X.shape[1]]|=ok
    return M
t=time.time(); s=temizle(); P=nakliyeci(); L=[]
for p in P:
    ad=p.name.split('.')[0]; bpy.ops.object.select_all(action='DESELECT'); p.select_set(True); bpy.context.view_layer.objects.active=p
    if p.modifiers: p.data=bpy.data.meshes.new_from_object(p.evaluated_get(bpy.context.evaluated_depsgraph_get())); p.modifiers.clear()
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); v=np.empty(len(p.data.vertices)*3,f32); p.data.vertices.foreach_get('co',v); w=agirlik(ad,v.reshape(-1,3).astype(float)); q=p.copy(); q.data=p.data.copy(); bpy.context.collection.objects.link(q)
    for k,x in w.items():
        g=q.vertex_groups.new(name=k); x=np.round(x,2)
        for d in np.unique(x):
            if d>.01: g.add(np.nonzero(x==d)[0].tolist(),float(d),'REPLACE')
    n=sum(len(f.vertices)-2 for f in q.data.polygons); h={'kafa':1700,'sakal':900,'sac':500,'kep':700,'kep-on':200,'siper':500,'gomlek':2600,'yelek':1700,'serit':1100,'kot':2200,'eldiven':2400,'bot':1300,'taban':400,'kemer':350,'canta':350,'kapak':120,'manset':350,'biyik':160,'kas':120,'bagcik':90}.get(ad)
    if h: sadelestir(q,h)
    [q.data.uv_layers.remove(u) for u in list(q.data.uv_layers)]; L.append(q); q.data.attributes.new('yuz','INT','FACE').data.foreach_set('value',np.full(len(q.data.polygons),int(ad in YUZ),np.int32))
def ikiz(p): k=p.copy(); k.data=p.data.copy(); bpy.context.collection.objects.link(k); return k
ust2=tekle('ust2',[ikiz(p) for p in P if p.name.split('.')[0] not in YUZ]); ust=tekle('ust',P); alt=tekle('nakliyeci',L); uv_ac(alt,pay=.003); print('ALT',sum(len(p.vertices)-2 for p in alt.data.polygons),round(time.time()-t,1)); BOY=1024 if '--hizli' in sys.argv else 1536; ust2.hide_render=True; A1=pisir(ust,alt,'nakliyeci',BOY,48,.010)
# göz ve kaş hareket eder: altlarındaki deri onlarsız pişirilir, yoksa göz kapanınca izi görünür
ust.hide_render=True; ust2.hide_render=False; A2=pisir(ust2,alt,'nakliyeci',BOY,48,.010); ust2.hide_render=True; YM=ucgen_maske(alt,BOY)[...,None]; R,O,N=[np.where(YM,a,b) for a,b in zip(A1,A2)]; print('YUZ MASKE',int(YM.sum()))
kaydet('nakliyeci',R,O,N); bpy.data.objects.remove(ust); bpy.data.objects.remove(ust2); alt.data.materials.clear(); alt.data.materials.append(bpy.data.materials.new('nakliyeci'))
ar=bpy.data.armatures.new('iskelet'); ao=bpy.data.objects.new('iskelet',ar); bpy.context.collection.objects.link(ao); bpy.ops.object.select_all(action='DESELECT'); ao.select_set(True); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
def kemik(ad,a,b,u,s=1): e=ar.edit_bones.new(ad); e.head=(a[0]*s,a[1],a[2]); e.tail=(b[0]*s,b[1],b[2]); e.parent=ar.edit_bones.get(u) if u else None
for ad,a,b,u in KE: kemik(ad,E_[a],E_[b],u)
for ek,sg in(('.p',1),('.n',-1)):
    for ad,a,b,u in YA: kemik(ad+ek,E_[a],E_[b],u if u in('gogus','kalca') else u+ek,sg)
for ek,sg in(('.p',1),('.n',-1)): kemik('goz'+ek,(.052,-.1405,1.543),(.052,-.1405,1.573),'bas',sg); kemik('kas'+ek,(.052,-.146,1.585),(.052,-.146,1.615),'bas',sg)   # göz kırpma, bakış, kaş
bpy.ops.object.mode_set(mode='OBJECT'); alt.parent=ao; m=alt.modifiers.new('a','ARMATURE'); m.object=ao; bpy.ops.object.select_all(action='DESELECT'); ao.select_set(True); alt.select_set(True); bpy.context.view_layer.objects.active=ao
bpy.ops.export_scene.gltf(filepath=os.path.join(C,'nakliyeci.glb'),export_format='GLB',use_selection=True,export_materials='EXPORT',export_yup=True,export_skins=True,export_animations=False,export_def_bones=False,export_influence_nb=4)
print('BITTI nakliyeci',round(time.time()-t,1))
