"""esyalar2'deki eşyaları tek oturumda pişirir: ./calis.sh pisir2.py [ad...] ; ad verilmezse hepsi."""
import sys, time, traceback
import esyalar, esyalar2
from kutuphane import *
from pisir import C, uv_ac, pisir, kaydet, yer_golgesi, disa

BUYUK = {'buzdolabi', 'camasir', 'televizyon', 'bavul', 'pazar_arabasi', 'camasirlik', 'gitar', 'masa', 'sehpa', 'sifonyer', 'portmanto', 'davul_firin', 'klozet', 'fici'}   # 1024 doku
YUKSEKTEN = {'puf', 'top', 'pazar_arabasi', 'kedi', 'kedi_bacak', 'kedi_kuyruk'}                                      # yüz yüz boyanan yoğun ağ: hafif ağa normaliyle aktarılır
UCGEN = {'ayak': 1300, 'kulaklik': 2000, 'baret': 2000, 'gozluk': 1500, 'gunes_gozlugu': 1500, 'kedi': 4200, 'kedi_bacak': 500, 'kedi_kuyruk': 700, 'gitar': 6500, 'supurge': 6500, 'klozet': 5200, 'cuce': 6500, 'sallanan_at': 6500, 'ayi': 5200, 'pazar_arabasi': 6500, 'camasirlik': 6500, 'vantilator': 6500, 'kaktus': 5000, 'bust': 5200, 'televizyon': 5200, 'semaver': 6000, 'portmanto': 6000}
KORU = ('havlu', 'gomlek', 'ortu', 'atki', 'dantel', 'balik')                      # ince kumaşlar sadeleşince diş diş oluyor
_tekle = tekle


def hafif_tekle(ad, objs):
    """Parça parça sadeleştirir: küçük parçalar korunur, yoğun yontular bütçeye iner."""
    hedef = UCGEN.get(ad, 4200); dg = bpy.context.evaluated_depsgraph_get(); say = {}
    for o in objs:
        if o.modifiers: m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = m
        say[o] = sum(len(p.vertices) - 2 for p in o.data.polygons)
    tut = {o for o, n in say.items() if n <= 420 or o.name.startswith(KORU)}; kucuk = sum(say[o] for o in tut); buyuk = sum(n for o, n in say.items() if o not in tut); oran = max(.02, (hedef - kucuk) / max(1, buyuk))
    if oran < 1:
        for o, n in say.items():
            if o in tut: continue
            m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, max(oran, 420 / n))
    return _tekle(ad, objs)


def bir(ad):
    t = time.time(); s = temizle(); n = 1024 if ad in BUYUK else 512; f = esyalar2.HEPSI2.get(ad) or esyalar.HEPSI[ad]
    esyalar.tekle = esyalar2.tekle = hafif_tekle; o = f(); esyalar.tekle = esyalar2.tekle = _tekle
    for u in list(o.data.uv_layers): o.data.uv_layers.remove(u)
    uv_ac(o); isikli = [i for i, m in enumerate(o.data.materials) if m.name.startswith('abajur')]; ix = [int(p.material_index in isikli) for p in o.data.polygons]
    if ad in YUKSEKTEN: ust = f(); ust.name = 'ust'; R, O, N = pisir(ust, o, ad, n, kafes=.010); ust.hide_render = True
    else: R, O, N = pisir(o, o, ad, n)
    kaydet(ad, R, O, N); b = [Vector(c) for c in o.bound_box]; olc = lambda i: (min(v[i] for v in b), max(v[i] for v in b)); (x0, x1), (y0, y1), (z0, z1) = olc(0), olc(1), olc(2)
    oz = yer_golgesi(o, ad, 128 if n == 512 else 256, .12 if z1 < .7 and max(x1 - x0, y1 - y0) < .5 else .28); oz.update(en=x1 - x0, derin=y1 - y0, boy=z1)
    o.data.materials.clear(); o.data.materials.append(bpy.data.materials.new(ad))
    if isikli: o.data.materials.append(bpy.data.materials.new('isikli')); [setattr(p, 'material_index', i) for p, i in zip(o.data.polygons, ix)]
    disa(o, ad, oz=oz); print('BITTI', ad, sum(len(p.vertices) - 2 for p in o.data.polygons), 'ucgen', 'boyut %.2f %.2f %.2f' % (x1 - x0, y1 - y0, z1), round(time.time() - t, 1), 'sn', flush=True)


if __name__ == '__main__':
    for ad in sys.argv[sys.argv.index('--') + 1:] or list(esyalar2.HEPSI2): bir(ad)
