"""Taşınma günü salona yığılan eşyalar: evin her odasından tanıdık siluetler. Önleri -Y, tabanları z=0, birim metre."""
from kutuphane import *
from esyalar import CEV, PIR, BOY, bacak, kitap

KROM = lambda: malzeme('krom', '#cfd3d6', .22, 1)
KOYU = lambda: malzeme('koyu', '#1d1a1a', .45)
EMAYE = lambda ad, renk: malzeme('emaye-' + ad, renk, .24)
PLASTIK = lambda ad, renk: malzeme('plastik-' + ad, renk, .38)


def kopya(prof, **k):
    return puruzsuz(prof, k.get('n', 5))


# ---------- mutfak ----------
def caydanlik():
    """İki katlı çaydanlık: altta su, üstte demlik."""
    P = []; e = EMAYE('kirmizi', '#c2352b'); k = KROM(); s = KOYU()
    P.append(torna('alt', kopya([(0, 0), (.105, 0), (.118, .012), (.134, .055), (.126, .115), (.098, .150), (.088, .156)], n=7), e, seg=36))
    P.append(torna('serit', [(.0875, .152), (.096, .154), (.096, .164), (.0875, .166)], k, seg=32))
    P.append(torna('ust', kopya([(.070, .164), (.082, .172), (.096, .205), (.088, .248), (.062, .270), (.050, .274)], n=6), e, seg=32))
    P.append(torna('kapak', kopya([(.058, .270), (.060, .278), (.042, .292), (.014, .300), (.008, .306)], n=5), k, seg=28))
    P.append(torna('topuz', kopya([(.007, .302), (.007, .310), (.018, .318), (.016, .332), (0, .338)], n=5), s, seg=16))
    P.append(boru('emzik1', kopya([(-.115, 0, .055), (-.160, 0, .075), (-.178, 0, .110), (-.205, 0, .132)], n=6), .017, e, 12, r_fn=lambda t: 1.35 - .65 * t))
    P.append(boru('emzik2', kopya([(-.080, 0, .195), (-.115, 0, .212), (-.128, 0, .240), (-.150, 0, .256)], n=6), .012, e, 12, r_fn=lambda t: 1.35 - .65 * t))
    P.append(boru('kulp1', kopya([(.095, 0, .138), (.165, 0, .150), (.190, 0, .115), (.178, 0, .062)], n=7), .012, s, 10))
    P.append(boru('kulp2', kopya([(.072, 0, .252), (.128, 0, .262), (.146, 0, .232), (.134, 0, .192)], n=7), .010, s, 10))
    return tekle('caydanlik', P)


def semaver():
    P = []; b = PIR(); s = KOYU()
    P.append(torna('govde', kopya([(0, .0), (.095, 0), (.100, .014), (.074, .030), (.044, .052), (.040, .078), (.070, .100), (.132, .170), (.140, .250), (.112, .330), (.080, .365), (.074, .380), (.092, .392), (.092, .404)], n=6), b, seg=36))
    P.append(torna('baca', kopya([(.060, .404), (.048, .420), (.046, .470), (.066, .486), (.070, .498), (.058, .500)], n=5), b, seg=24))
    P.append(torna('demlik', kopya([(.030, .500), (.052, .506), (.066, .540), (.054, .580), (.034, .592)], n=6), malzeme('porselen', '#f0ead9', .18), seg=26))
    P.append(torna('dkapak', kopya([(.036, .590), (.024, .604), (.006, .610), (.010, .622), (0, .630)], n=5), malzeme('cini', '#2f8f96', .2), seg=20))
    P.append(boru('demz', kopya([(-.055, 0, .535), (-.085, 0, .552), (-.105, 0, .588)], n=6), .009, malzeme('porselen', '#f0ead9', .18), 10, r_fn=lambda t: 1.3 - .6 * t))
    P.append(boru('dkulp', kopya([(.050, 0, .572), (.092, 0, .578), (.092, 0, .540), (.060, 0, .524)], n=6), .006, malzeme('porselen', '#f0ead9', .18), 8))
    for i in (-1, 1):
        P.append(boru('kulp', kopya([(i * .118, 0, .318), (i * .186, 0, .330), (i * .196, 0, .270), (i * .140, 0, .232)], n=7), .0095, b, 10))
        P.append(torna('tutma', kopya([(.006, -.036), (.015, -.028), (.017, 0), (.015, .028), (.006, .036)], n=4), s, (i * .195, 0, .292), 14, (0, 0, 1)))
    P.append(boru('musluk', kopya([(0, -.120, .150), (0, -.165, .150), (0, -.184, .140), (0, -.186, .110)], n=6), .012, b, 12, r_fn=lambda t: 1.2 - .35 * t))
    P.append(kutu_ag('anahtar', (0, -.168, .178), (.026, .005, .010), b, .004, 2)); P.append(torna('mil', [(.006, .150), (.006, .182)], b, (0, -.168, 0), 10))
    for x in (-1, 1):
        for y in (-1, 1): P.append(torna('ayak', kopya([(0, 0), (.016, .002), (.018, .014), (.008, .024)], n=4), b, (x * .072, y * .072, -.018), 14))
    o = tekle('semaver', P); o.data.transform(Matrix.Translation((0, 0, .018))); return o


def tencere():
    """Düdüklü tencere."""
    P = []; k = KROM(); s = KOYU()
    P.append(torna('govde', kopya([(0, 0), (.128, 0), (.140, .010), (.142, .040), (.142, .150), (.146, .158)], n=5), k, seg=40))
    P.append(torna('kapak', kopya([(.150, .156), (.152, .172), (.140, .184), (.090, .204), (.030, .212), (0, .213)], n=6), k, seg=40))
    P.append(kutu_ag('kol1', (0, -.235, .150), (.022, .085, .012), s, .010, 3)); P.append(kutu_ag('kol2', (0, -.232, .182), (.020, .090, .012), s, .010, 3))
    P.append(kutu_ag('kol3', (0, .170, .150), (.032, .026, .011), s, .010, 3))
    P.append(torna('duduk', kopya([(.010, .210), (.010, .226), (.024, .230), (.026, .250), (.018, .258), (.008, .262), (.008, .274), (0, .278)], n=4), s, seg=18))
    P.append(torna('dugme', [(.012, .206), (.012, .220), (0, .222)], EMAYE('kirmizi', '#c2352b'), (.070, .010, 0), 14))
    P.append(kutu_ag('kopru', (0, -.010, .216), (.012, .120, .006), k, .004, 2))
    return tekle('tencere', P)


def tost():
    """Yuvarlak köşeli ekmek kızartma makinesi; dilimler dışarı bakar."""
    P = []; e = EMAYE('nane', '#7fc4ad'); k = KROM(); s = KOYU(); em = malzeme('ekmek', '#d9a35c', .85); kb = malzeme('kabuk', '#8f5526', .85)
    P.append(yont('g', lambda p: kutu(p, (0, 0, .115), (.170, .092, .090), .055), (-.19, -.11, .01), (.19, .11, .22), .006, e))
    P.append(kutu_ag('taban', (0, 0, .018), (.155, .080, .016), s, .008, 2)); P.append(kutu_ag('ust', (0, 0, .2035), (.128, .056, .004), k, .003, 2))
    for i in (-1, 1):
        y = i * .026; P.append(kutu_ag('yarik', (0, y, .2065), (.110, .016, .0025), s, .001, 1))
        P.append(yont('dilim', lambda p, y=y: np.minimum(kutu(p, (0, y, .205), (.066, .0095, .050), .009), yb(kapsul(p, (-.050, y, .250), (.050, y, .250), .0095), kutu(p, (0, y, .240), (.076, .0095, .022), .009), .01)), (-.09, y - .02, .20), (.09, y + .02, .28), .005, em))
        P.append(boru('kabuk', kopya([(-.066, y, .205), (-.072, y, .232), (-.076, y, .252), (-.050, y, .264), (0, y, .262), (.050, y, .264), (.076, y, .252), (.072, y, .232), (.066, y, .205)], n=4), .0092, kb, 8))
    P.append(kutu_ag('kol', (.186, 0, .150), (.020, .022, .010), s, .007, 2)); P.append(kutu_ag('kolyar', (.1705, 0, .125), (.002, .006, .045), s, .001, 1))
    P.append(torna('ayar', kopya([(.022, 0), (.022, .012), (.016, .018), (0, .019)], n=3), k, (-.095, -.088, .072), 20, (0, -1, 0))); P.append(kutu_ag('cizgi', (0, -.0935, .118), (.105, .002, .005), k, .002, 1))
    return tekle('tost', P)


def vazo():
    P = []; a = malzeme('sir', '#2a5fa8', .16); b = malzeme('sir2', '#f2ead6', .2)
    pr = kopya([(0, 0), (.062, 0), (.068, .010), (.060, .026), (.096, .090), (.124, .170), (.118, .240), (.078, .300), (.048, .338), (.046, .372), (.070, .398)], n=7)
    P.append(torna('govde', pr + [(.066, .400), (.042, .374), (.040, .330), (0, .300)], b, seg=40))
    for z0, z1, o in ((.024, .034, .004), (.296, .306, .003), (.392, .402, .003)):
        r = max(r for r, z in pr if abs(z - (z0 + z1) / 2) < .014); P.append(torna('kusak', [(r - .002, z0), (r + o, z0 + .002), (r + o, z1 - .002), (r - .002, z1)], a, seg=40))
    for i in range(6):                                                          # çini lalesi: gövdeye sarılan yapraklar
        t = i / 6 * 2 * math.pi
        for u, w in ((0, 1.), (-.22, .7), (.22, .7)):
            yol = []
            for h in np.linspace(.075, .235 if u == 0 else .20, 9):
                r = float(np.interp(h, [z for _, z in pr], [r for r, _ in pr])) + .0012; f = (h - .075) / .16; yol.append((r * math.cos(t + u * f * 1.1), r * math.sin(t + u * f * 1.1), h))
            P.append(boru('yaprak', yol, .0075, a if u == 0 else malzeme('sir3', '#c8402f', .2), 6, r_fn=lambda x, w=w: w * (.25 + 1.2 * math.sin(math.pi * min(1, x * 1.02 + .02)) ** .8)))
    return tekle('vazo', P)


# ---------- salon ----------
def televizyon():
    """Ahşap kasalı, çubuk antenli, konik ayaklı tüplü televizyon."""
    P = []; c = CEV(BOY); s = KOYU(); k = PIR(); W, D, H = .74, .44, .50; z0 = .24; zc = z0 + H / 2
    P.append(kutu_ag('kasa', (0, 0, zc), (W / 2, D / 2, H / 2), c, .035, 5)); P.append(kutu_ag('on', (0, -D / 2 + .004, zc), (W / 2 - .030, .012, H / 2 - .030), malzeme('krem', '#e8d9b4', .5), .012, 3))
    P.append(yont('cam', lambda p: yk(kutu(p, (-.075, -D / 2 - .006, zc), (.225, .040, .185), .035), kure(p, (-.075, 1.75, zc), 2.012), .012), (-.32, -.29, zc - .21), (.17, -.17, zc + .21), .006, malzeme('ekran', '#26332f', .10)))
    P.append(yont('cerceve', lambda p: yc(kutu(p, (-.075, -D / 2 - .008, zc), (.245, .016, .205), .012), kutu(p, (-.075, -D / 2, zc), (.222, .08, .182), .034), .008), (-.34, -.25, zc - .23), (.19, -.20, zc + .23), .005, s))
    for z in (zc + .13, zc + .04): P.append(torna('ayar', kopya([(.034, 0), (.034, .010), (.026, .024), (0, .026)], n=4), k, (.262, -D / 2 - .006, z), 24, (0, -1, 0))); P.append(kutu_ag('cz', (.262, -D / 2 - .034, z + .012), (.0025, .002, .011), s, 0))
    for i in range(6): P.append(kutu_ag('izgara', (.262, -D / 2 - .009, zc - .050 - i * .020), (.052, .003, .005), s, .002, 1))
    P.append(torna('antaban', kopya([(0, .0), (.055, 0), (.050, .018), (.022, .032), (0, .034)], n=5), s, (.02, .05, z0 + H - .004), 22))
    dn = malzeme('dantel', '#f6f1e2', .9); v = [(.02 + .30 * .5 * u, .0 + .30 * w, 0) for u, w in ((0, 0),)]; n = 64; v = [(-.02, 0, z0 + H + .004)] + [(-.02 + (.235 + .014 * abs(math.sin(4 * t))) * math.cos(t), (.172 + .012 * abs(math.sin(4 * t))) * math.sin(t), z0 + H + .003) for t in np.linspace(0, 2 * math.pi, n, endpoint=False)]; o = ag('dantel', v, [(0, i + 1, (i + 1) % n + 1) for i in range(n)], dn); so = o.modifiers.new('k', 'SOLIDIFY'); so.thickness = .004; P.append(o)
    ucg = [(-.13, -D / 2 - .0155, z0 + H - .13), (.09, -D / 2 - .0155, z0 + H - .13)]; o = ag('dantel2', [(-.16, -D / 2 + .02, z0 + H + .005), (.12, -D / 2 + .02, z0 + H + .005), (.12, -D / 2 - .012, z0 + H + .002), (-.16, -D / 2 - .012, z0 + H + .002), (-.02, -D / 2 - .014, z0 + H - .105)], [(0, 1, 2, 3)], dn, True); P.append(o); o = ag('dantel3', [(-.16, -D / 2 - .012, z0 + H + .003), (.12, -D / 2 - .012, z0 + H + .003), (-.02, -D / 2 - .0135, z0 + H - .105)], [(0, 2, 1)], dn, True); so = o.modifiers.new('k', 'SOLIDIFY'); so.thickness = .004; P.append(o)
    for i in (-1, 1): P.append(boru('anten', [(.02, .05, z0 + H + .02), (.02 + i * .20, .05, z0 + H + .30)], .0042, KROM(), 8)); P.append(torna('uc', [(0, -.010), (.009, -.004), (.009, .004), (0, .010)], s, (.02 + i * .20, .05, z0 + H + .30), 10))
    for x in (-1, 1):
        for y in (-1, 1): P.append(boru('ayak', [(x * .30, y * .15, z0 + .01), (x * .355, y * .185, .0)], .019, c, 12, r_fn=lambda t: 1.1 - .5 * t)); P.append(torna('uc', [(0, 0), (.011, 0), (.013, .030)], k, (x * .354, y * .184, 0), 12))
    return tekle('televizyon', P)


def radyo():
    P = []; c = CEV(BOY); k = PIR(); W, D, H = .40, .19, .26
    P.append(kutu_ag('kasa', (0, 0, H / 2 + .012), (W / 2, D / 2, H / 2), c, .040, 6)); P.append(kutu_ag('on', (0, -D / 2 + .002, H / 2 + .012), (W / 2 - .026, .008, H / 2 - .026), malzeme('krem', '#e8d9b4', .5), .008, 2))
    P.append(kutu_ag('kumas', (-.066, -D / 2 - .004, H / 2 + .040), (.098, .005, .070), malzeme('orgu', '#a5662c', .95), .010, 2))
    for i in range(9): P.append(kutu_ag('tel', (-.066 - .084 + i * .021, -D / 2 - .010, H / 2 + .040), (.0028, .002, .066), k, .001, 1))
    P.append(torna('kadran', [(.052, 0), (.052, .006), (.046, .010), (0, .010)], malzeme('kadran', '#f3e6c4', .45), (.108, -D / 2 - .004, H / 2 + .046), 28, (0, -1, 0))); P.append(torna('kc', kopya([(.050, 0), (.056, .008), (.050, .015), (.045, .011)], n=3), k, (.108, -D / 2 - .004, H / 2 + .046), 28, (0, -1, 0)))
    P.append(kutu_ag('ibre', (.122, -D / 2 - .016, H / 2 + .060), (.024, .001, .0024), malzeme('kirmizi-boya', '#c8321f', .4), 0, 1, (0, -45, 0)))
    for x in (-.120, -.060, 0, .108): P.append(torna('dugme', kopya([(.018, 0), (.018, .012), (.013, .020), (0, .021)], n=3), k if x < .05 else malzeme('kirmizi-boya', '#c8321f', .4), (x, -D / 2 - .004, .056), 18, (0, -1, 0)))
    P.append(boru('kulp', kopya([(-.110, 0, H + .010), (-.095, 0, H + .055), (0, 0, H + .066), (.095, 0, H + .055), (.110, 0, H + .010)], n=6), .009, k, 10))
    for x in (-1, 1): P.append(kutu_ag('ayak', (x * .14, 0, .007), (.022, .07, .008), KOYU(), .004, 1))
    return tekle('radyo', P)


def masa_lambasi():
    P = []; g = EMAYE('zumrut', '#1f7a52'); b = PIR()
    P.append(torna('taban', kopya([(0, 0), (.082, 0), (.086, .010), (.070, .022), (.026, .034), (.014, .060), (.022, .085), (.012, .110), (.012, .230)], n=6), b, seg=32))
    P.append(torna('abajur', kopya([(.020, .350), (.052, .342), (.105, .290), (.132, .225)], n=8) + [(.129, .223)] + kopya([(.101, .287), (.050, .337), (.018, .345)], n=8), malzeme('abajur2', '#ffd58a', .8, isik=1.4), seg=36))
    P.append(torna('biye', [(.129, .218), (.136, .222), (.136, .232), (.128, .234)], g, seg=36)); P.append(torna('tepe', kopya([(.022, .344), (.024, .352), (.010, .362), (.012, .374), (0, .384)], n=4), b, seg=16))
    P.append(torna('boncuk', kopya([(.012, .120), (.034, .150), (.034, .180), (.012, .208)], n=6), g, seg=24)); P.append(boru('zincir', [(.060, -.010, .300), (.060, -.012, .170)], .0022, b, 6)); P.append(torna('zu', [(0, -.010), (.007, -.004), (.007, .004), (0, .010)], b, (.060, -.012, .165), 10))
    return tekle('masa_lambasi', P)


def gramofon():
    P = []; c = CEV(BOY); b = PIR(); s = KOYU()
    P.append(kutu_ag('kasa', (0, 0, .085), (.185, .185, .070), c, .010, 3)); P.append(kutu_ag('alt', (0, 0, .014), (.205, .205, .014), c, .010, 3)); P.append(kutu_ag('ust', (0, 0, .160), (.198, .198, .010), c, .008, 3))
    P.append(torna('plak', [(0, .008), (.030, .008), (.032, .007), (.150, .006), (.152, 0)], malzeme('plak', '#141214', .28), (0, -.010, .170), 40)); P.append(torna('etiket', [(0, .0092), (.044, .0088)], malzeme('kirmizi-boya', '#c8321f', .4), (0, -.010, .170), 28)); P.append(torna('mil', [(.005, 0), (.005, .020), (0, .023)], b, (0, -.010, .170), 10))
    P.append(boru('boyun', kopya([(.02, .170, .165), (.02, .205, .250), (.02, .190, .360), (.02, .110, .430), (.02, .020, .450)], n=8), .018, b, 14, r_fn=lambda t: .75 + .6 * t))
    yon = Vector((-.05, -.86, .42)).normalized(); P.append(torna('huni', kopya([(.024, -.02), (.036, .06), (.070, .15), (.140, .235), (.235, .285)], n=8) + [(.238, .287), (.232, .290)] + kopya([(.136, .243), (.066, .158), (.030, .068), (.010, .02)], n=8), malzeme('huni', '#d79a2f', .26, 1), (.02, .02, .45), 40, yon))
    P.append(boru('kol', kopya([(.150, .120, .180), (.140, .060, .205), (.100, -.010, .200), (.070, -.040, .186)], n=6), .007, KROM(), 10)); P.append(torna('kbas', [(0, -.012), (.018, -.010), (.018, .008), (0, .010)], KROM(), (.066, -.044, .186), 14, (.3, .3, 1)))
    P.append(boru('krank', [(.185, .02, .085), (.235, .02, .085), (.235, .02, .035)], .006, KROM(), 8)); P.append(torna('kt', kopya([(.005, 0), (.012, .008), (.012, .038), (.005, .046)], n=3), s, (.235, .02, .035), 12, (1, 0, 0)))
    return tekle('gramofon', P)


def dunya():
    """Pirinç yaylı okul küresi; karalar gürültüyle boyanır."""
    P = []; b = PIR(); c = CEV(); egik = Vector((math.sin(math.radians(23)), 0, math.cos(math.radians(23)))); m0 = Vector((0, 0, .275)); R = .150
    m = bpy.data.materials.get('dunya')
    if not m:
        m = malzeme('dunya', '#2c6f9e', .35); nt = m.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 7.5; n.inputs['Detail'].default_value = 5; n.inputs['Roughness'].default_value = .52
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].position = 0; e[0].color = srgb('#2b6d9c'); e[1].position = .505; e[1].color = srgb('#e4cf94'); x = e.new(.52); x.color = srgb('#6f9a4c'); x = e.new(.60); x.color = srgb('#c79a52'); x = e.new(.68); x.color = srgb('#8f5a34')
        nt.links.new(tc.outputs['Object'], n.inputs[0]); nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    pr = [(R * math.sin(t), -R * math.cos(t)) for t in np.linspace(0.001, math.pi - .001, 24)]; P.append(torna('yer', pr, m, tuple(m0), 36, egik))
    a0 = math.radians(23); P.append(boru('yay', [(.176 * math.sin(a0 + t), 0, .275 + .176 * math.cos(a0 + t)) for t in np.linspace(-.05, math.pi + .05, 26)], .0075, b, 10))
    for i in (-1, 1): P.append(torna('mil', kopya([(.006, 0), (.006, .030), (.012, .036), (0, .046)], n=3), b, tuple(m0 + egik * (i * .148)), 12, egik * i))
    P.append(torna('sap', kopya([(.0, 0), (.110, 0), (.114, .012), (.092, .026), (.036, .040), (.020, .062), (.026, .080), (.014, .102)], n=6), c, seg=32)); P.append(torna('bilezik', [(.018, .094), (.022, .098), (.022, .106), (.016, .110)], b, seg=18))
    return tekle('dunya', P)


def telefon():
    """Çevirmeli ev telefonu."""
    P = []; e = EMAYE('bordo', '#8e2430'); s = KOYU(); b = PIR()
    P.append(yont('govde', lambda p: yk(kutu(p, (0, 0, .055), (.128, .112, .055), .026), (p[2] - f32(.100)) * f32(.88) - (p[1] - f32(.02)) * f32(.46), .03), (-.15, -.13, -.01), (.15, .13, .13), .005, e))
    for x in (-1, 1): P.append(kutu_ag('catal', (x * .062, .052, .122), (.012, .034, .020), e, .010, 3))
    P.append(yont('ahize', lambda p: yb(kapsul(p, (-.100, .052, .158), (.100, .052, .158), .017), np.minimum(elips(p, (-.112, .052, .146), (.036, .034, .026)), elips(p, (.112, .052, .146), (.036, .034, .026))), .03), (-.17, 0, .11), (.17, .11, .19), .005, s))
    yon = (0, -.46, .88); m = Vector((0, -.040, .083)); P.append(torna('kadran', [(.070, 0), (.070, .006), (.062, .009), (0, .009)], malzeme('kadran', '#f3e6c4', .45), tuple(m), 32, yon)); y = Vector(yon).normalized(); u = Vector((1, 0, 0)); w = y.cross(u)
    P.append(torna('cark', kopya([(.066, .009), (.066, .015), (.060, .018), (.030, .018), (.026, .014)], n=2), b, tuple(m), 32, yon)); P.append(torna('gobek', [(.028, .014), (.028, .021), (0, .022)], e, tuple(m), 24, yon))
    for i in range(10): t = math.radians(65 + i * 28); q = m + u * (math.cos(t) * .046) + w * (math.sin(t) * .046); P.append(torna('delik', [(0, .0192), (.0085, .0188)], malzeme('kadran', '#f3e6c4', .45), tuple(q), 12, yon)); P.append(torna('nok', [(0, .0205), (.0022, .020)], s, tuple(q), 6, yon))
    P.append(boru('kordon', [(.128 + .020 * math.sin(t * 1.2) + .008 * math.cos(t * 9), .060 - .012 * t + .0, .020 + .012 * math.sin(t * 9) + .010) for t in np.linspace(0, 6.2, 90)], .0038, s, 6))
    return tekle('telefon', P)


def calar_saat():
    P = []; e = EMAYE('sari', '#f0b92b'); k = KROM(); s = malzeme('siyah', '#1a1410', .5); z = .125
    P.append(torna('govde', kopya([(.0, -.048), (.080, -.046), (.100, -.034), (.104, 0), (.100, .034)], n=4), e, (0, 0, z), 36, (0, -1, 0))); P.append(torna('cember', kopya([(.090, .030), (.106, .034), (.104, .046), (.088, .044)], n=3), k, (0, 0, z), 36, (0, -1, 0))); P.append(torna('kadran', [(0, .040), (.091, .040)], malzeme('kadran', '#f3e6c4', .45), (0, 0, z), 36, (0, -1, 0)))
    for i in range(12): a = math.radians(30 * i); P.append(kutu_ag('r', (math.sin(a) * .072, -.0412, z + math.cos(a) * .072), (.0028 if i % 3 else .0042, .0008, .008 if i % 3 else .012), s, 0, 1, (0, math.degrees(a), 0)))
    for a, u, g in ((-55, .040, .0042), (62, .058, .0030)): r = math.radians(a); P.append(kutu_ag('ib', (math.sin(r) * u * .45, -.0432, z + math.cos(r) * u * .45), (g, .0010, u * .58), s, .001, 1, (0, a, 0)))
    P.append(torna('mil', [(0, .047), (.006, .045), (.007, .041)], k, (0, 0, z), 12, (0, -1, 0)))
    for i in (-1, 1):
        y = Vector((i * .55, 0, .83)).normalized(); P.append(torna('can', kopya([(.044, .0), (.043, .012), (.030, .030), (0, .038)], n=5), k, tuple(Vector((0, 0, z)) + y * .112), 24, y)); P.append(torna('civi', [(.005, -.020), (.005, .040), (.008, .042), (0, .050)], k, tuple(Vector((0, 0, z)) + y * .112), 10, y))
        P.append(boru('ayak', [(i * .058, 0, z - .078), (i * .092, 0, .004)], .008, k, 10)); P.append(torna('top', [(0, -.010), (.011, -.003), (.011, .003), (0, .010)], k, (i * .092, 0, .011), 12))
    P.append(kutu_ag('tokmak', (0, 0, z + .142), (.014, .007, .010), k, .004, 2)); P.append(boru('tk', [(0, 0, z + .10), (0, 0, z + .14)], .003, k, 6)); P.append(boru('kulp', kopya([(-.060, 0, z + .165), (-.030, 0, z + .195), (.030, 0, z + .195), (.060, 0, z + .165)], n=6), .005, k, 8))
    return tekle('calar_saat', P)


def kupa():
    P = []; b = malzeme('altin', '#e8b23a', .24, 1); c = CEV(BOY)
    P.append(kutu_ag('kaide', (0, 0, .040), (.085, .085, .040), c, .008, 3)); P.append(kutu_ag('plaka', (0, -.0865, .042), (.050, .002, .018), b, .002, 1)); P.append(kutu_ag('kaide2', (0, 0, .088), (.062, .062, .010), c, .005, 2))
    P.append(torna('kadeh', kopya([(.050, .096), (.048, .104), (.020, .118), (.013, .150), (.024, .166), (.013, .182), (.030, .205), (.082, .250), (.106, .320), (.110, .400)], n=6) + [(.114, .404), (.106, .406), (.100, .330), (.074, .262), (0, .240)], b, seg=36))
    for i in (-1, 1): P.append(boru('kulp', kopya([(i * .104, 0, .380), (i * .165, 0, .392), (i * .180, 0, .335), (i * .130, 0, .275), (i * .078, 0, .252)], n=7), .0085, b, 10, r_fn=lambda t: 1.2 - .4 * t))
    st = []; ic = []
    for i in range(10): a = math.pi / 2 + i * math.pi / 5; r = .040 if i % 2 == 0 else .017; st.append((r * math.cos(a), r * math.sin(a)))
    v = [(0, -.119, .325)] + [(x, -.108 - 0 * abs(x), .325 + y) for x, y in st]; P.append(ag('yildiz', v, [(0, i, i % 10 + 1) for i in range(1, 11)], malzeme('kirmizi-boya', '#c8321f', .4), True))
    return tekle('kupa', P)


def bavul():
    """Deri kayışlı, çıkartmalı eski bavul; dik durur."""
    P = []; d = malzeme('deri', '#9a5a2c', .55); d2 = malzeme('deri2', '#5b2f18', .5); b = PIR(); W, D, H = .62, .22, .46
    P.append(kutu_ag('g', (0, 0, H / 2 + .012), (W / 2, D / 2, H / 2), d, .040, 5))
    P.append(kutu_ag('yarik', (0, 0, H / 2 + .012), (W / 2 + .003, .006, H / 2 + .003), d2, .003, 1))
    for x in (-.19, .19):
        P.append(kutu_ag('kayis', (x, 0, H / 2 + .012), (.024, D / 2 + .006, H / 2 + .006), d2, .010, 2)); P.append(kutu_ag('toka', (x, -D / 2 - .009, H * .70), (.030, .004, .024), b, .004, 2)); P.append(kutu_ag('tokaic', (x, -D / 2 - .0125, H * .70), (.017, .0025, .012), d2, .002, 1))
    for x in (-1, 1):
        for z in (-1, 1):
            P.append(yont('kose', lambda p, x=x, z=z: np.maximum(kutu(p, (0, 0, H / 2 + .012), (W / 2 + .006, D / 2 + .006, H / 2 + .006), .042), kure(p, (x * W / 2, 0, H / 2 + .012 + z * H / 2), .125)), (min(x * W / 2 - x * .12, x * W / 2 + x * .02), -D / 2 - .02, H / 2 + .012 + min(z * H / 2 - z * .12, z * H / 2 + z * .02)), (max(x * W / 2 - x * .12, x * W / 2 + x * .02), D / 2 + .02, H / 2 + .012 + max(z * H / 2 - z * .12, z * H / 2 + z * .02)), .008, d2))
    P.append(boru('kulp', kopya([(-.080, 0, H + .014), (-.070, 0, H + .048), (0, 0, H + .058), (.070, 0, H + .048), (.080, 0, H + .014)], n=6), .013, d2, 12))
    for x, z, r, w, h, a in ((-.05, .20, '#2f8f96', .060, .042, 12), (.07, .33, '#e9d8a8', .046, .034, -9), (-.03, .36, '#c8402f', .034, .034, 45), (.02, .10, '#efe4cb', .052, .030, 6)):
        P.append(kutu_ag('cik', (x, -D / 2 - .0012, z), (w, .0014, h), malzeme('cik' + r, r, .6), .001, 1, (0, a, 0))); P.append(kutu_ag('cik2', (x, -D / 2 - .0024, z), (w * .74, .0010, h * .22), malzeme('cik-ic' + r, '#f7efdc' if r != '#efe4cb' else '#2b4f77', .6), 0, 1, (0, a, 0)))
    return tekle('bavul', P)


def gitar():
    """Ayaklı sehpasında klasik gitar."""
    P = []; g = ahsap('ladin', '#b0682a', '#e2a052', (0, 90, 0), .9, .30); y = CEV(); s = KOYU(); eg = -12
    def govde(p):
        q = don(tasi(p, 0, .05, .13), 'x', eg); x, yy, z = q; k = yb(L2(x, (z - f32(.155))) - f32(.168), L2(x, (z - f32(.375))) - f32(.128), .13); return yk(k, np.abs(yy) - f32(.045), .012)
    P.append(yont('govde', govde, (-.19, -.08, .10), (.19, .22, .70), .0065, y))
    D = Matrix.Translation((0, .05, .13)) @ Matrix.Rotation(math.radians(eg), 4, 'X'); L = []
    ust = yont('ust', lambda q: yk(yb(L2(q[0], q[2] - f32(.155)) - f32(.160), L2(q[0], q[2] - f32(.375)) - f32(.120), .13), np.abs(q[1] + f32(.045)) - f32(.004), .002), (-.18, -.055, -.02), (.18, -.035, .52), .005, g); L.append(ust)
    L.append(torna('delik', [(0, .0012), (.043, .001)], s, (0, -.049, .275), 32, (0, -1, 0))); L.append(torna('rozet', [(.043, .0006), (.045, .0020), (.056, .0020), (.058, .0006)], malzeme('rozet', '#7a2a1c', .4), (0, -.049, .275), 32, (0, -1, 0)))
    L.append(kutu_ag('kopru', (0, -.055, .115), (.062, .008, .011), y, .004, 2)); L.append(kutu_ag('sap', (0, -.045, .660), (.026, .014, .235), y, .008, 2)); L.append(kutu_ag('tusluk', (0, -.060, .575), (.024, .004, .275), s, .002, 1))
    for i in range(12): L.append(kutu_ag('perde', (0, -.0645, .335 + .50 * (1 - 2 ** (-i / 7)) * 1.35), (.024, .001, .0014), KROM(), 0))
    L.append(kutu_ag('bas', (0, -.036, .950), (.037, .010, .070), y, .008, 2, (-8, 0, 0)))
    for i in (-1, 1):
        for j in range(3): L.append(torna('burgu', kopya([(.004, 0), (.004, .020), (.010, .024), (.009, .038), (0, .040)], n=3), malzeme('fildisi', '#f0e6cf', .4), (i * .034, -.036, .905 + j * .044), 10, (i, 0, 0)))
    for i in range(6): x = (i - 2.5) * .0072; L.append(boru('tel', [(x * 1.15, -.066, .115), (x, -.069, .84), (x * 1.2, -.052, .93)], .0011, KROM(), 4))
    for o in L:
        o.matrix_world = D @ o.matrix_world if not o.rotation_mode == 'QUATERNION' else D @ Matrix.LocRotScale(o.location, o.rotation_quaternion, None)
    for x in (-1, 1): P.append(boru('sehpa', kopya([(x * .15, -.10, .012), (x * .13, -.055, .135), (x * .10, .13, .12), (x * .05, .22, .30)], n=6), .010, s, 10)); P.append(boru('sa', [(x * .15, -.10, .012), (x * .20, .20, .012), (x * .05, .22, .30)], .010, s, 10))
    P.append(boru('sb', [(-.05, .22, .30), (.05, .22, .30)], .010, s, 10)); P.append(boru('sc', [(0, .22, .30), (0, .235, .56), (0, .195, .60)], .010, s, 10))
    return tekle('gitar', P + L)


def sandalye():
    P = []; c = CEV(); y = CEV(BOY); k = kadife('petrol', '#17525c', '#2c8390')
    P.append(kutu_ag('kusak', (0, 0, .420), (.205, .200, .030), c, .008, 2))
    P.append(yont('minder', lambda p: kutu(p, (0, -.005, .470), (.212, .208, .034), .030) - f32(.014) * np.exp(-(p[0] / f32(.15)) ** 2 - (p[1] / f32(.15)) ** 2), (-.23, -.23, .42), (.23, .22, .53), .007, k))
    for x in (-1, 1):
        P.append(torna('on', bacak(.40, .034), c, (x * .175, -.170, 0), 18))
        P.append(boru('arka', kopya([(x * .172, .215, 0), (x * .176, .185, .25), (x * .178, .185, .47), (x * .172, .235, .74), (x * .160, .285, .96)], n=6), .019, c, 12, r_fn=lambda t: 1 + .15 * math.sin(t * 9)))
        P.append(boru('yan', [(x * .175, -.165, .16), (x * .175, .195, .17)], .011, c, 10))
    P.append(boru('ark', [(-.175, .01, .165), (.175, .01, .165)], .011, c, 10))
    P.append(boru('tac', kopya([(-.175, .285, .955), (-.09, .300, 1.005), (0, .305, 1.022), (.09, .300, 1.005), (.175, .285, .955)], n=6), .025, y, 12, r_fn=lambda t: .75 + .5 * math.sin(math.pi * t))); P.append(boru('taban', [(-.170, .222, .64), (.170, .222, .64)], .015, c, 10))
    for i in (-2, -1, 0, 1, 2): P.append(boru('cubuk', kopya([(i * .060, .222, .64), (i * .064, .262, .80), (i * .062, .292, .97)], n=5), .0095, c, 8, r_fn=lambda t: 1 + .55 * math.sin(math.pi * t)))
    return tekle('sandalye', P)


def puf():
    """Fas işi deri puf: dilimli, dikişli."""
    P = []; a = malzeme('puf1', '#c4572c', .55); b = malzeme('puf2', '#efd9a7', .6); n = 12
    def f(p):
        t = np.arctan2(p[1], p[0]); r = L2(p[0], p[1]); z = p[2] - f32(.185); bog = f32(.012) * np.abs(np.cos(t * n / 2)) ** f32(.35); return (elips((r * 1., np.zeros_like(r), z), (0, 0, 0), (.285, 1, .215)) + f32(.012) - bog) * f32(.9)
    o = yont('g', lambda p: yk(f(p), np.abs(p[2] - f32(.180)) - f32(.178), .045), (-.31, -.31, 0), (.31, .31, .38), .0075, a); P.append(o); o.data.materials.append(b)
    for f_ in o.data.polygons: t = math.atan2(f_.center.y, f_.center.x); f_.material_index = int((t + math.pi) / (2 * math.pi) * n + .5) % 2
    P.append(torna('dugme', kopya([(.052, 0), (.050, .010), (.030, .018), (0, .020)], n=4), PIR(), (0, 0, .345), 24))
    return tekle('puf', P)


# ---------- çocuk odası ----------
def ordek():
    y = PLASTIK('sari', '#f7c31e'); t = PLASTIK('turuncu', '#ee6a1c'); s = KOYU(); P = []
    def g(p):
        d = elips(p, (0, .020, .100), (.112, .150, .100)); d = yb(d, elips(p, (0, .150, .150), (.045, .055, .050)), .07); d = yb(d, kure(p, (0, -.065, .245), .088), .035); a = (np.abs(p[0]), p[1], p[2]); d = yb(d, elips(don(tasi(a, .105, .045, .115), 'x', -14), (0, 0, 0), (.026, .085, .052)), .018); return yk(d, f32(.006) - p[2], .012)
    P.append(yont('g', g, (-.15, -.17, 0), (.15, .23, .35), .0055, y))
    P.append(yont('gaga', lambda p: yb(elips(p, (0, -.158, .238), (.044, .042, .013)), elips(p, (0, -.152, .224), (.034, .032, .009)), .008), (-.06, -.21, .20), (.06, -.10, .26), .004, t))
    for i in (-1, 1): P.append(torna('goz', kopya([(.0, .010), (.009, .008), (.014, 0)], n=3), s, (i * .040, -.138, .272), 14, (i * .45, -.86, .22))); P.append(torna('isik', [(0, .0125), (.004, .011)], malzeme('beyaz', '#ffffff', .4), (i * .042, -.139, .276), 8, (i * .45, -.86, .22)))
    return tekle('ordek', P)


def ayi():
    """Oturan pelüş ayı."""
    P = []; k = kadife('ayi', '#8a5227', '#c08044'); k2 = kadife('ayi2', '#cfa56b', '#efd3a0'); s = KOYU()
    def g(p):
        a = (np.abs(p[0]), p[1], p[2]); d = elips(p, (0, .02, .170), (.135, .115, .165)); d = yb(d, elips(p, (0, -.010, .405), (.132, .118, .118)), .035); d = yb(d, yk(kure(a, (.105, .012, .505), .048), -kure(a, (.112, -.050, .508), .036), .012), .014)
        d = yb(d, kapsul(a, (.115, -.005, .270), (.180, -.075, .160), .046, .042), .025); d = yb(d, kapsul(a, (.085, -.060, .058), (.130, -.190, .055), .060, .054), .03); return yk(d, f32(.003) - p[2], .010)
    P.append(yont('g', g, (-.26, -.27, 0), (.26, .16, .57), .0068, k))
    P.append(yont('acik', lambda p: birlestir([elips(p, (0, -.112, .372), (.056, .048, .043)), elips(p, (0, -.080, .175), (.082, .030, .100)), elips((np.abs(p[0]), p[1], p[2]), (.133, -.232, .060), (.038, .016, .040)), elips((np.abs(p[0]), p[1], p[2]), (.108, -.022, .506), (.026, .014, .026))], .004), (-.18, -.26, .01), (.18, .02, .55), .0055, k2))
    P.append(yont('burun', lambda p: elips(p, (0, -.158, .390), (.020, .012, .014)), (-.03, -.18, .37), (.03, -.13, .41), .0035, s)); P.append(boru('agiz', kopya([(-.022, -.152, .350), (-.010, -.160, .344), (0, -.161, .354), (.010, -.160, .344), (.022, -.152, .350)], n=4), .0028, s, 6)); P.append(boru('agiz2', [(0, -.161, .354), (0, -.162, .380)], .0025, s, 6))
    for i in (-1, 1): P.append(torna('goz', kopya([(0, .010), (.010, .008), (.015, 0)], n=3), s, (i * .047, -.112, .432), 14, (i * .35, -.92, .15)))
    P.append(yont('fiyonk', lambda p: np.minimum(yb(elips(don(tasi((np.abs(p[0]), p[1], p[2]), .045, -.118, .292), 'y', 20), (0, 0, 0), (.044, .014, .026)), elips(p, (0, -.122, .292), (.014, .016, .015)), .006), f32(9)), (-.11, -.15, .25), (.11, -.09, .34), .004, malzeme('kirmizi-boya', '#c8321f', .4)))
    return tekle('ayi', P)


def kumbara():
    pe = PLASTIK('pembe', '#f0959b'); s = KOYU(); P = []
    def g(p):
        a = (np.abs(p[0]), p[1], p[2]); d = elips(p, (0, .010, .140), (.118, .155, .112)); d = yb(d, elips(p, (0, -.125, .150), (.082, .070, .078)), .03); d = yb(d, silindir(p, (0, -.200, .142), .040, .050, 'y', .012), .014); d = yb(d, kapsul(a, (.062, -.085, .070), (.066, -.090, .020), .028), .02); d = yb(d, kapsul(a, (.064, .100, .070), (.066, .105, .020), .030), .02)
        q = don(tasi(a, .062, -.120, .222), 'y', 24); d = yb(d, yk(elips(q, (0, 0, 0), (.034, .014, .046)), -kure(q, (0, -.030, .004), .030), .006), .010); d = yc(d, kutu(p, (0, .02, .255), (.008, .040, .030), .003), .004); return yk(d, f32(.004) - p[2], .006)
    P.append(yont('g', g, (-.14, -.24, 0), (.14, .18, .30), .0052, pe))
    for i in (-1, 1): P.append(torna('delik', [(0, .0010), (.0085, .0006)], malzeme('koyu-pembe', '#b84f5c', .5), (i * .015, -.2252, .142), 12, (0, -1, 0))); P.append(torna('goz', kopya([(0, .008), (.008, .006), (.0115, 0)], n=3), s, (i * .046, -.180, .182), 12, (i * .5, -.8, .3)))
    P.append(boru('kuyruk', [(.012 * math.cos(t) * (1 + 0 * t), .160 + .007 * t, .165 + .012 * math.sin(t)) for t in np.linspace(0, 9, 30)], .0055, pe, 8))
    for i in range(6): t = i / 6 * 2 * math.pi + .3; P.append(torna('cicek', [(0, .0016), (.011, .0008)], malzeme('beyaz', '#ffffff', .4), (.1178, .030 + math.cos(t) * .018, .140 + math.sin(t) * .018), 10, (1, 0, 0))); P.append(torna('cicek', [(0, .0016), (.011, .0008)], malzeme('beyaz', '#ffffff', .4), (-.1178, .030 + math.cos(t) * .018, .140 + math.sin(t) * .018), 10, (-1, 0, 0)))
    for i in (-1, 1): P.append(torna('gob', [(0, .0030), (.010, .0014)], PLASTIK('sari', '#f7c31e'), (i * .1178, .030, .140), 10, (i, 0, 0)))
    return tekle('kumbara', P)


def top():
    """Siyah beyaz futbol topu."""
    import itertools
    R = .125; f = (1 + 5 ** .5) / 2; m = malzeme('top-beyaz', '#f1ece0', .45); s = malzeme('top-siyah', '#1e1b1c', .45)
    ik = np.array([(0, a, b * f) for a in (-1, 1) for b in (-1, 1)] + [(a, b * f, 0) for a in (-1, 1) for b in (-1, 1)] + [(b * f, 0, a) for a in (-1, 1) for b in (-1, 1)], float); ik /= np.linalg.norm(ik[0])
    yz = [np.array(t) for t in itertools.combinations(range(12), 3) if all(abs(np.linalg.norm(ik[i] - ik[j]) - 1.0515) < .01 for i, j in itertools.combinations(t, 2))]; alt = np.array([ik[t].mean(0) for t in yz]); alt /= np.linalg.norm(alt, axis=1)[:, None]
    def g(p):
        r = L2(*p) + f32(1e-6); u = [p[i] / r for i in range(3)]; be = np.max([u[0] * f32(c[0]) + u[1] * f32(c[1]) + u[2] * f32(c[2]) + f32(.0515) for c in ik], 0); al = np.sort([u[0] * f32(c[0]) + u[1] * f32(c[1]) + u[2] * f32(c[2]) for c in alt], 0); ikinci = np.maximum(al[-2], be); ilk_ = np.maximum(al[-1], be); return r - f32(R) + f32(.0035) * np.exp(-((ilk_ - np.where(be >= al[-1], al[-1], ikinci)) / f32(.018)) ** 2)
    o = yont('top', g, (-R, -R, -R), (R, R, R), .0048, m); o.data.materials.append(s)
    c = np.array([q.center.normalized()[:] for q in o.data.polygons]); be = (c @ ik.T).max(1) + .0515; al = (c @ alt.T).max(1); o.data.polygons.foreach_set('material_index', (be > al).astype(np.int32)); o.data.transform(Matrix.Rotation(.4, 4, 'X') @ Matrix.Rotation(.3, 4, 'Y')); o.data.transform(Matrix.Translation((0, 0, R))); return tekle('top', [o])


def sallanan_at():
    P = []; b = malzeme('at', '#e9dcc0', .45); k = malzeme('kirmizi-boya', '#c8321f', .4); s = KOYU(); ye = malzeme('yele', '#5b2f18', .8); m = malzeme('mavi-boya', '#2b5f94', .4)
    def g(p):
        a = (np.abs(p[0]), p[1], p[2]); d = elips(p, (0, .04, .440), (.098, .215, .105)); d = yb(d, kapsul(p, (0, -.130, .490), (0, -.225, .660), .072, .052), .05); d = yb(d, kapsul(p, (0, -.225, .680), (0, -.335, .610), .052, .036), .03); d = yb(d, kapsul(a, (.030, -.205, .725), (.036, -.200, .765), .014, .006), .012)
        d = yb(d, kapsul(a, (.060, -.115, .400), (.085, -.215, .110), .038, .024), .03); return yb(d, kapsul(a, (.060, .190, .400), (.085, .270, .110), .042, .024), .03)
    P.append(yont('g', g, (-.13, -.40, .07), (.13, .33, .79), .0068, b))
    for x in (-1, 1):
        P.append(boru('salla', [(x * .100, .03 + .62 * math.sin(t), .68 - .66 * math.cos(t)) for t in np.linspace(-.92, .92, 28)], .021, k, 10, r_fn=lambda t: 1.)); P.append(torna('goz', kopya([(0, .008), (.009, .006), (.012, 0)], n=3), s, (x * .044, -.262, .692), 12, (x, -.25, .15)))
        P.append(torna('toka', [(0, .003), (.018, .002), (.02, 0)], PIR(), (x * .098, .02, .470), 14, (x, 0, .3)))
    for y in (-.215, .275): P.append(boru('kiris', [(-.10, y, .100), (.10, y, .100)], .014, k, 10))
    P.append(yont('eyer', lambda p: np.maximum(elips(p, (0, .04, .445), (.106, .222, .113)), np.maximum(np.abs(p[1] - f32(.04)) - f32(.090), f32(.43) - p[2])), (-.12, -.08, .42), (.12, .16, .57), .006, k)); P.append(yont('eyer2', lambda p: np.maximum(elips(p, (0, .04, .447), (.110, .226, .119)), np.maximum(np.abs(p[1] - f32(.04)) - f32(.055), f32(.47) - p[2])), (-.12, -.04, .46), (.12, .12, .58), .006, m))
    P.append(yont('yele', lambda p: birlestir([kure(p, (f32(.0), y, z), r) for y, z, r in ((-.200, .760, .026), (-.175, .725, .032), (-.150, .680, .036), (-.128, .630, .036), (-.110, .580, .032), (-.255, .745, .022))], .02), (-.05, -.29, .53), (.05, -.06, .80), .0055, ye)); P.append(yont('kuyruk', lambda p: kapsul(p, (0, .245, .480), (0, .330, .330), .020, .036), (-.05, .20, .27), (.05, .38, .52), .0055, ye))
    P.append(boru('dizgin', kopya([(-.050, -.300, .640), (-.075, -.200, .600), (0, -.100, .575), (.075, -.200, .600), (.050, -.300, .640)], n=6), .006, k, 8)); P.append(boru('tutma', [(-.110, -.215, .640), (.110, -.215, .640)], .012, k, 10))
    o = tekle('sallanan_at', P); z = min(v.co.z for v in o.data.vertices); o.data.transform(Matrix.Translation((0, 0, -z))); return o


# ---------- banyo ve kiler ----------
def klozet():
    P = []; p_ = malzeme('vitrifiye', '#f3f1ea', .12); s = malzeme('oturak', '#f8f6f0', .25)
    def g(p):
        x, y, z = p; d = yk(elips(p, (0, -.075, .400), (.190, .265, .330)), z - f32(.392), .012); d = yb(d, kutu(p, (0, .02, .11), (.110, .190, .110), .05), .09); d = yb(d, kutu(p, (0, .04, .030), (.135, .230, .030), .02), .03); d = yb(d, kutu(p, (0, .215, .330), (.150, .080, .070), .03), .05); return yc(d, elips(p, (0, -.090, .420), (.130, .185, .190)), .015)
    P.append(yont('g', g, (-.21, -.36, 0), (.21, .32, .42), .0072, p_))
    P.append(yont('oturak', lambda p: np.maximum(np.maximum(L2(p[0] / f32(.196), (p[1] + f32(.075)) / f32(.262)) - 1, 1 - L2(p[0] / f32(.126), (p[1] + f32(.090)) / f32(.176))) * f32(.13), np.abs(p[2] - f32(.408)) - f32(.012)), (-.21, -.35, .38), (.21, .20, .44), .0065, s))
    eg = Matrix.Translation((0, .185, .425)) @ Matrix.Rotation(math.radians(-80), 4, 'X'); k = yont('kapak', lambda p: np.maximum((L2(p[0] / f32(.192), p[1] / f32(.250)) - 1) * f32(.19), np.abs(p[2]) - f32(.009)) - f32(.004), (-.21, -.27, -.03), (.21, .27, .03), .0065, s); k.data.transform(eg @ Matrix.Translation((0, -.245, 0))); P.append(k)
    P.append(kutu_ag('rez', (0, .275, .600), (.205, .085, .185), p_, .035, 5)); P.append(kutu_ag('rk', (0, .272, .797), (.215, .095, .016), p_, .012, 3)); P.append(torna('dugme', kopya([(.028, 0), (.028, .008), (.022, .012), (0, .012)], n=3), KROM(), (0, .272, .812), 24))
    return tekle('klozet', P)


def camasir():
    P = []; b = malzeme('beyaz-esya', '#eceae2', .28); g = malzeme('gri-esya', '#c9ccca', .35); k = KROM(); s = KOYU(); W, D, H = .60, .56, .84
    P.append(kutu_ag('g', (0, 0, H / 2 + .01), (W / 2, D / 2, H / 2), b, .022, 4)); P.append(kutu_ag('panel', (0, -D / 2 - .001, H - .075), (W / 2 - .016, .006, .058), g, .006, 2)); P.append(kutu_ag('cekmece', (-.185, -D / 2 - .008, H - .075), (.088, .006, .042), b, .005, 2))
    P.append(torna('dugme', kopya([(.040, 0), (.040, .012), (.030, .028), (0, .030)], n=4), k, (.055, -D / 2 - .006, H - .075), 28, (0, -1, 0))); P.append(kutu_ag('ibre', (.055, -D / 2 - .036, H - .055), (.003, .002, .014), s, 0))
    for i in range(3): P.append(torna('tus', [(.011, 0), (.011, .008), (0, .009)], malzeme('tus' + str(i), ('#c8321f', '#f0b92b', '#3f8f57')[i], .4), (.150 + i * .044, -D / 2 - .006, H - .075), 14, (0, -1, 0)))
    z = .395; P.append(torna('halka', kopya([(.150, .0), (.205, .004), (.208, .020), (.196, .034), (.160, .038), (.148, .026)], n=4), g, (0, -D / 2, z), 44, (0, -1, 0))); P.append(torna('halka2', kopya([(.146, .024), (.158, .036), (.150, .044), (.140, .034)], n=3), k, (0, -D / 2, z), 40, (0, -1, 0))); P.append(torna('cam', kopya([(0, .058), (.060, .053), (.110, .040), (.146, .022)], n=5), malzeme('ekran', '#26332f', .10), (0, -D / 2, z), 36, (0, -1, 0)))
    P.append(kutu_ag('kulp', (.176, -D / 2 - .038, z), (.012, .010, .040), s, .006, 2)); P.append(kutu_ag('filtre', (.215, -D / 2 - .002, .085), (.050, .005, .040), g, .005, 2)); P.append(kutu_ag('baza', (0, .01, .018), (W / 2 - .02, D / 2 - .02, .018), s, 0))
    return tekle('camasir', P)


def buzdolabi():
    """Yuvarlak köşeli 60'lar buzdolabı, üstünde mıknatıslar."""
    P = []; e = EMAYE('buz', '#a9d3cf'); k = KROM(); W, D, H = .64, .60, 1.52
    P.append(kutu_ag('g', (0, .03, H / 2 + .06), (W / 2, D / 2 - .03, H / 2), e, .075, 7)); P.append(kutu_ag('ust', (0, -D / 2 + .028, H - .165), (W / 2 - .010, .034, .200), e, .030, 5)); P.append(kutu_ag('alt', (0, -D / 2 + .028, .625), (W / 2 - .010, .034, .525), e, .030, 5))
    for z, h in ((H - .22, .085), (.92, .12)): P.append(boru('kol', kopya([(.245, -D / 2 - .008, z - h), (.245, -D / 2 - .042, z - h + .025), (.245, -D / 2 - .042, z + h - .025), (.245, -D / 2 - .008, z + h)], n=5), .012, k, 12))
    P.append(kutu_ag('marka', (-.17, -D / 2 - .008, H - .06), (.070, .004, .012), k, .003, 2)); P.append(kutu_ag('serit', (0, -D / 2 - .007, .205), (W / 2 - .05, .003, .010), k, .002, 1))
    for x, z, r, t in ((-.16, .98, '#c8402f', 0), (-.07, .90, '#f0b92b', 1), (-.19, .84, '#2f6f9e', 2), (.05, 1.00, '#3f8f57', 1)):
        P.append(torna('mik', kopya([(.022, 0), (.022, .005), (.014, .010), (0, .011)], n=3), malzeme('mik' + r, r, .4), (x, -D / 2 - .006, z), 5 if t == 0 else 16 if t == 1 else 4, (0, -1, 0)))
    P.append(kutu_ag('not', (-.115, -D / 2 - .0068, .845), (.050, .0012, .062), malzeme('kagit', '#f6eecb', .8), 0, 1, (0, 5, 0)))
    for i in range(4): P.append(kutu_ag('yazi', (-.118 + .004 * i, -D / 2 - .0084, .880 - i * .020), (.034 - .006 * (i == 3), .0006, .0022), malzeme('kalem', '#3a4a6a', .8), 0, 1, (0, 5, 0)))
    for x in (-1, 1):
        for y in (-1, 1): P.append(torna('ayak', kopya([(.020, 0), (.026, .010), (.020, .060), (.030, .080)], n=3), k, (x * .24, y * .20 + .03, 0), 14))
    return tekle('buzdolabi', P)


def supurge():
    """Kızaklı, hortumlu elektrik süpürgesi."""
    P = []; e = EMAYE('nar', '#c93f3a'); s = KOYU(); k = KROM()
    P.append(yont('g', lambda p: yb(yk(elips(p, (0, .06, .170), (.155, .245, .135)), f32(.055) - p[2], .02), kutu(p, (0, .06, .075), (.130, .210, .028), .02), .03), (-.18, -.20, .02), (.18, .32, .32), .007, e)); P.append(yont('serit', lambda p: np.maximum(elips(p, (0, .06, .170), (.1575, .2475, .1375)), np.abs(p[2] - f32(.170)) - f32(.009)), (-.17, -.20, .15), (.17, .32, .19), .0055, k))
    for x in (-1, 1): P.append(torna('tek', kopya([(0, .022), (.055, .020), (.066, .010), (.066, -.010), (.055, -.020)], n=3), s, (x * .142, .190, .066), 24, (x, 0, 0)))
    P.append(torna('on', kopya([(0, .010), (.022, .008), (.028, -.008)], n=3), s, (0, -.110, .028), 16, (0, 0, 1))); P.append(boru('kulp', kopya([(0, -.010, .292), (0, .010, .335), (0, .110, .335), (0, .140, .292)], n=5), .012, s, 10))
    P.append(torna('agiz', [(.034, 0), (.036, .030), (.028, .042)], s, (0, -.170, .170), 20, (0, -1, .15)))
    yol = kopya([(0, -.205, .178), (0, -.275, .200), (.06, -.310, .290), (.17, -.250, .400), (.235, -.090, .520), (.225, .035, .640), (.215, .060, .760)], n=12); P.append(boru('hortum', yol, .019, s, 12, r_fn=lambda t: 1 + .10 * math.sin(t * 260)))
    P.append(boru('boru', [(.215, .060, .755), (.215, -.115, .090)], .015, k, 12)); P.append(boru('tut', kopya([(.215, .058, .745), (.215, .078, .820), (.215, .130, .850)], n=5), .019, s, 12)); P.append(kutu_ag('baslik', (.215, -.155, .032), (.130, .046, .028), s, .016, 3)); P.append(kutu_ag('bs', (.215, -.200, .028), (.122, .004, .010), e, .003, 1))
    return tekle('supurge', P)


def koni():
    P = []; t = PLASTIK('koni', '#f0601c'); b = malzeme('reflektor', '#f4efe4', .45); s = KOYU()
    P.append(kutu_ag('taban', (0, 0, .018), (.185, .185, .018), t, .014, 3)); r = lambda z: .135 - (.135 - .026) * (z - .036) / (.56 - .036)
    P.append(torna('g', [(r(.036) + .012, .030), (r(.046) + .002, .046)] + [(r(z), z) for z in np.linspace(.06, .55, 10)] + [(.022, .562), (.014, .560), (.012, .54), (0, .53)], t, seg=36))
    for a, c in ((.20, .285), (.365, .425)): P.append(torna('serit', [(r(a) - .001, a), (r(a) + .003, a + .002), (r(c) + .003, c - .002), (r(c) - .001, c)], b, seg=36))
    return tekle('koni', P)


def cuce():
    """Bahçe cücesi: kırmızı külah, beyaz sakal, elinde fener."""
    P = []; k = malzeme('cuce-kulah', '#c4302b', .5); m = malzeme('cuce-ceket', '#2f6da0', .55); t = malzeme('ten', '#eab48c', .6); b = malzeme('sakal', '#f3ede0', .8); s = KOYU(); kh = malzeme('cuce-pantolon', '#6b4a2c', .7)
    P.append(yont('govde', lambda p: birlestir([elips(p, (0, .010, .215), (.105, .095, .125)), kapsul((np.abs(p[0]), p[1], p[2]), (.105, .000, .275), (.150, -.055, .190), .036, .032)], .02), (-.20, -.12, .08), (.20, .12, .35), .0055, m)); P.append(yont('pant', lambda p: birlestir([elips(p, (0, .010, .125), (.100, .090, .060)), kapsul((np.abs(p[0]), p[1], p[2]), (.050, .005, .110), (.055, .000, .050), .046)], .02), (-.13, -.10, .01), (.13, .12, .19), .0055, kh))
    P.append(yont('ayak', lambda p: yk(elips((np.abs(p[0]), p[1], p[2]), (.060, -.035, .030), (.046, .080, .040)), f32(.002) - p[2], .006), (-.12, -.13, -.01), (.12, .06, .08), .005, s)); P.append(torna('kemer', [(.100, .148), (.108, .152), (.108, .176), (.100, .180)], s, (0, .010, 0), 28)); P.append(kutu_ag('toka', (0, -.095, .164), (.020, .006, .017), PIR(), .004, 2))
    P.append(yont('bas', lambda p: birlestir([kure(p, (0, .000, .375), .078), kure(p, (0, -.082, .372), .020), kure((np.abs(p[0]), p[1], p[2]), (.076, .0, .372), .018)], .008), (-.11, -.12, .28), (.11, .09, .47), .005, t)); P.append(yont('el', lambda p: kure((np.abs(p[0]), p[1], p[2]), (.152, -.062, .176), .029), (-.19, -.10, .14), (.19, -.02, .21), .005, t))
    P.append(yont('sakal', lambda p: birlestir([elips(p, (0, -.048, .320), (.070, .044, .060)), kapsul(p, (0, -.075, .300), (0, -.085, .205), .044, .010), kapsul((np.abs(p[0]), p[1], p[2]), (.010, -.088, .350), (.050, -.080, .340), .015, .008), elips(p, (0, .040, .370), (.074, .052, .060))], .012) , (-.10, -.13, .18), (.10, .11, .45), .005, b))
    P.append(yont('kulah', lambda p: birlestir([kapsul(p, (0, .0, .425), (0, .020, .560), .078, .034), kapsul(p, (0, .020, .560), (.030, .050, .640), .034, .010), simit(p, (0, 0, .418), .074, .015)], .015), (-.11, -.11, .38), (.11, .11, .67), .0055, k))
    for i in (-1, 1): P.append(torna('goz', kopya([(0, .007), (.007, .005), (.010, 0)], n=3), s, (i * .028, -.070, .395), 12, (i * .3, -.9, .2)))
    P.append(torna('fener', kopya([(.022, 0), (.024, .006), (.018, .010)], n=2) + [(.017, .045), (.024, .048), (.010, .064), (0, .066)], malzeme('fener', '#ffd27a', .4), (.156, -.080, .080), 12)); P.append(boru('fk', [(.156, -.080, .145), (.154, -.074, .170)], .003, s, 6))
    return tekle('cuce', P)


def kova():
    """Emaye kova, içinde viledalı paspas yok; yalın ve parlak."""
    P = []; e = EMAYE('mavi', '#3f7fb5'); b = malzeme('emaye-ic', '#eef0ea', .25); s = malzeme('emaye-kenar', '#1f3550', .3)
    P.append(torna('dis', [(0, 0), (.104, 0), (.108, .006), (.110, .016), (.150, .255), (.152, .262)], e, seg=40)); P.append(torna('ic', [(.149, .262), (.147, .255), (.106, .022), (0, .018)], b, seg=40)); P.append(torna('kenar', kopya([(.148, .256), (.157, .258), (.157, .268), (.148, .268)], n=3), s, seg=40))
    for i in (-1, 1): P.append(torna('kulak', [(0, .012), (.014, .010), (.016, 0)], s, (i * .146, 0, .232), 14, (i, 0, 0)))
    P.append(boru('kulp', kopya([(-.155, 0, .234), (-.150, -.050, .300), (-.090, -.105, .362), (0, -.125, .382), (.090, -.105, .362), (.150, -.050, .300), (.155, 0, .234)], n=6), .0055, KROM(), 8)); P.append(torna('tahta', kopya([(.008, -.050), (.015, -.040), (.015, .040), (.008, .050)], n=3), CEV(), (0, -.125, .382), 14, (1, 0, 0)))
    return tekle('kova', P)


def pompa():
    """Lavabo pompası."""
    P = []; r = PLASTIK('lastik', '#b8322a'); a = ahsap('kayin', '#a5662c', '#e0a562', (0, 0, 0), 1.4, .5)
    P.append(torna('g', kopya([(.100, 0), (.105, .010), (.100, .024), (.094, .040), (.086, .085), (.056, .122), (.028, .134), (.024, .160), (.020, .166)], n=6), r, seg=36)); P.append(torna('ic', [(.099, .001), (.080, .060), (0, .090)][::-1], KOYU(), seg=28)); P.append(torna('sap', kopya([(.015, .140), (.0155, .30), (.0155, .52), (.019, .560), (.017, .590), (0, .600)], n=5), a, seg=16))
    return tekle('pompa', P)


def kaktus():
    P = []; y = malzeme('kaktus', '#4d8a45', .6); s = malzeme('saksi', '#d98f63', .65); d = malzeme('diken', '#f3ecd2', .6); c = malzeme('cicek', '#e8557a', .5); r = np.random.default_rng(5)
    P.append(torna('saksi', [(0, 0), (.072, 0), (.088, .110), (.100, .112), (.102, .140), (.090, .142), (.086, .124), (0, .122)], s, seg=32)); P.append(torna('toprak', [(0, .132), (.087, .128)], malzeme('toprak', '#3a2417', .95), seg=20))
    def dilim(q, R):                                                            # boyuna olukları olan gövde
        t = np.arctan2(q[1], q[0]); return f32(R * .10) * np.abs(np.sin(t * 5)) ** f32(.5)
    def g(p):
        a = kapsul(p, (0, 0, .13), (0, 0, .400), .062, .056) + f32(.006) - dilim(p, .062); b1 = birlestir([kapsul(p, (.05, 0, .240), (.118, 0, .250), .030), kapsul(p, (.118, 0, .250), (.122, 0, .340), .032, .028)], .02); b2 = birlestir([kapsul(p, (-.05, 0, .200), (-.105, 0, .205), .027), kapsul(p, (-.105, 0, .205), (-.110, 0, .275), .029, .025)], .02); return birlestir([a, b1, b2], .014)
    P.append(yont('g', g, (-.15, -.08, .12), (.16, .08, .47), .0052, y))
    for i in range(10):
        t = i * math.pi / 5 + .314
        for z in np.linspace(.165, .425, 8): R = .0665 - .012 * max(0, (z - .40) / .05); P.append(torna('d', [(0, .010), (.0032, 0)], d, (R * math.cos(t), R * math.sin(t), z + .008 * (i % 2)), 4, (math.cos(t), math.sin(t), .5)))
    for i in range(6): t = i * math.pi / 3; P.append(torna('ta', kopya([(0, .006), (.010, .004), (.012, -.004)], n=3), c, (.014 * math.cos(t), .014 * math.sin(t), .458), 8, (math.cos(t), math.sin(t), .7)))
    P.append(torna('go', [(0, .010), (.009, .006), (.010, 0)], PLASTIK('sari', '#f7c31e'), (0, 0, .458), 10))
    return tekle('kaktus', P)


def vantilator():
    P = []; e = EMAYE('nane', '#7fc4ad'); k = KROM(); s = KOYU(); z = .92
    P.append(torna('taban', kopya([(0, 0), (.170, 0), (.176, .012), (.150, .030), (.050, .046), (.024, .070), (.018, .11)], n=6), e, seg=36)); P.append(torna('direk', [(.016, .10), (.016, .50), (.012, .51), (.012, .84)], k, seg=16)); P.append(torna('bilezik', kopya([(.018, .490), (.026, .500), (.026, .520), (.016, .530)], n=3), s, seg=18))
    P.append(torna('motor', kopya([(0, -.150), (.045, -.145), (.070, -.110), (.072, -.050), (.058, -.030)], n=5), e, (0, .02, z), 28, (0, -1, 0))); P.append(kutu_ag('boyun', (0, .06, z - .085), (.022, .030, .040), e, .010, 3))
    for i in range(4):
        t = i * math.pi / 2 + .5; v = []; n = 7
        for j in range(n + 1):
            r = .035 + .155 * j / n; w = .062 * math.sin(math.pi * (.18 + .74 * j / n))
            for q in (-1, 1): a = t + q * w / r * .9 + .25 * j / n; v.append((r * math.cos(a), -.035 + q * .020, z + r * math.sin(a)))
        o = ag('kanat', v, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], EMAYE('krem', '#efe2bd')); m = o.modifiers.new('k', 'SOLIDIFY'); m.thickness = .005; P.append(o)
    P.append(torna('gobek', kopya([(0, .064), (.024, .058), (.036, .040), (.036, .018)], n=4), k, (0, 0, z), 22, (0, -1, 0)))
    R = .215
    for y, r in ((-.085, .5), (.022, .5)): pass
    for r, y in ((R, -.032), (R * .66, -.086), (R * .33, -.100), (R * .66, .020), (R * .4, .026)): P.append(boru('cember', [(r * math.cos(t), y, z + r * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40, endpoint=False)], .0052 if r == R else .0028, k, 6, True))
    for i in range(18): t = i * math.pi / 9; P.append(boru('tel', kopya([(.030 * math.cos(t), -.102, z + .030 * math.sin(t)), (R * .5 * math.cos(t), -.096, z + R * .5 * math.sin(t)), (R * .88 * math.cos(t), -.066, z + R * .88 * math.sin(t)), (R * math.cos(t), -.032, z + R * math.sin(t)), (R * .75 * math.cos(t), .016, z + R * .75 * math.sin(t)), (.060 * math.cos(t), .028, z + .060 * math.sin(t))], n=3), .0024, k, 5))
    P.append(torna('arma', [(0, .008), (.030, .006), (.034, 0)], e, (0, -.100, z), 22, (0, -1, 0)))
    return tekle('vantilator', P)


def akvaryum():
    """Fanusta balık: cam yerine açık mavi su, cam parlaklığı pürüzden gelir."""
    P = []; su = malzeme('su', '#9fd3dc', .06); t = PLASTIK('turuncu', '#ee6a1c'); k = malzeme('kum', '#dcc38d', .9); s = KOYU(); b = malzeme('beyaz', '#ffffff', .4); y = malzeme('yosun', '#4d8a45', .6)
    P.append(torna('fanus', kopya([(0, 0), (.085, 0), (.095, .008), (.150, .075), (.162, .140), (.140, .215), (.118, .240)], n=7), su, seg=40)); P.append(torna('agiz', kopya([(.114, .236), (.122, .246), (.134, .258), (.130, .264), (.116, .250)], n=3), b, seg=36)); P.append(torna('yuz', [(0, .238), (.117, .235)], malzeme('su2', '#bfe6ea', .05), seg=32))
    pr = [(.0, .0), (.095, .008), (.150, .075), (.162, .140), (.140, .215)]; yr = lambda z: float(np.interp(z, [q[1] for q in pr], [q[0] for q in pr]))
    P.append(torna('kum', [(yr(z) + .0008, z) for z in np.linspace(.004, .040, 6)], k, seg=40))
    def yuzeye(o, z, a):                                                        # süsleri camın içindeymiş gibi yüzeye oturtur
        r = yr(z) - .004; o.location = (r * math.sin(a), -r * math.cos(a), z); o.rotation_euler = (0, 0, a); return o
    P.append(yuzeye(yont('balik', lambda p: birlestir([elips(p, (0, 0, 0), (.052, .012, .034)), np.maximum(elips(p, (.062, 0, 0), (.032, .008, .036)), -elips(p, (.098, 0, 0), (.026, .05, .020))), elips(p, (.005, 0, .032), (.024, .006, .018))], .010), (-.06, -.02, -.05), (.11, .02, .06), .0035, t), .140, 0)); P.append(yuzeye(torna('gz', [(0, .0162), (.0085, .0150), (.0095, .008)], b, seg=14, yon=(0, -1, 0)), .148, -.20)); P[-1].rotation_mode = 'QUATERNION'; P.append(torna('gb', [(0, .0025), (.0050, .0015)], s, (yr(.148) * math.sin(-.20) * 1.09, -yr(.148) * math.cos(-.20) * 1.09, .148), 10, (-.2, -1, 0)))
    for a in (1.2, 1.45, -1.5, 2.6, 3.4, -2.3): P.append(boru('yos', [((yr(z) + .001) * math.sin(a + .10 * math.sin(z * 45)), -(yr(z) + .001) * math.cos(a + .10 * math.sin(z * 45)), z) for z in np.linspace(.030, .150 + .03 * math.sin(a * 7), 14)], .0055, y, 6, r_fn=lambda t: 1.3 - 1.1 * t))
    for a, z in ((-.55, .175), (-.60, .195), (-.52, .212)): P.append(torna('kab', [(0, .003), (.006, .001)], b, (yr(z) * math.sin(a), -yr(z) * math.cos(a), z), 10, (math.sin(a), -math.cos(a), 0)))
    return tekle('akvaryum', P)


def semsiyelik():
    P = []; e = EMAYE('cini', '#2f6f86'); b = PIR(); y = CEV()
    P.append(torna('g', kopya([(0, 0), (.110, 0), (.118, .012), (.112, .10), (.112, .40), (.122, .460)], n=5) + [(.126, .466), (.116, .468), (.106, .40), (.104, .05), (0, .04)], e, seg=36))
    for z in (.060, .400): P.append(torna('k', kopya([(.111, z - .010), (.120, z - .006), (.120, z + .006), (.111, z + .010)], n=2), b, seg=36))
    for (x, yy, a, r, h) in ((-.04, .02, -9, '#c4302b', .80), (.045, -.02, 8, '#f0b92b', .74), (.0, .05, 3, '#2f3a58', .86)):
        m = malzeme('sems' + r, r, .75); D = Vector((math.sin(math.radians(a)), .06, 1)).normalized(); n = Vector((x, yy, .05))
        def kat(ad, pr, mat, seg): P.append(torna(ad, pr, mat, tuple(n), seg, D))
        kat('bez', kopya([(.012, 0), (.030, .18), (.040, h - .28), (.026, h - .17), (.012, h - .13)], n=5), m, 9); kat('mil', [(.006, h - .15), (.006, h)], KROM(), 10); q = n + D * h; u = Vector((1, 0, 0)); P.append(boru('sap', [tuple(q + D * (.030 * math.sin(t)) + u * (.030 * (1 - math.cos(t)))) for t in np.linspace(-.3, 3.5, 14)], .009, y, 10))
    return tekle('semsiyelik', P)


def fici():
    P = []; a = ahsap('mese', '#6d3f1c', '#b9793e', (0, 0, 0), 1.1, .6); d = malzeme('cember', '#5a5550', .45, 1); n = 16; H = .70; r = lambda z: .205 + .055 * math.sin(math.pi * z / H)
    for i in range(n):
        t0, t1 = 2 * math.pi * i / n + .012, 2 * math.pi * (i + 1) / n - .012; v = []; Z = np.linspace(0, H, 9)
        for z in Z: v += [(r(z) * math.cos(t), r(z) * math.sin(t), z) for t in (t0, (t0 + t1) / 2, t1)] + [((r(z) - .022) * math.cos(t), (r(z) - .022) * math.sin(t), z) for t in (t1, t0)]
        q = [(j * 5 + k, j * 5 + (k + 1) % 5, (j + 1) * 5 + (k + 1) % 5, (j + 1) * 5 + k) for j in range(8) for k in range(5)]; P.append(ag('tahta', v, q, a))
    P.append(torna('ust', [(0, H - .030), (.190, H - .030), (.190, H - .06), (0, H - .06)][::-1], a, seg=28)); P.append(torna('alt', [(0, .03), (.190, .03)], a, seg=28)[0:] if False else torna('alt', [(.190, .03), (0, .03)], a, seg=28))
    for z in (.045, .175, H - .175, H - .045): P.append(torna('cb', [(r(z - .018) - .002, z - .018), (r(z - .018) + .005, z - .018), (r(z + .018) + .005, z + .018), (r(z + .018) - .002, z + .018)], d, seg=40))
    P.append(torna('tapa', kopya([(.022, 0), (.020, .016), (0, .018)], n=2), CEV(), (0, -r(.35) + .004, .35), 14, (0, -1, 0)))
    for i in range(n // 2): t = 4 * math.pi * i / n; P.append(kutu_ag('cz', (0, 0, H - .0292), (.0, .0, .0), a, 0)) if False else None
    return tekle('fici', [p for p in P if p])


def bust():
    """Alçı büst: kıvırcık saçlı, dalgın bir bey."""
    a = malzeme('alci', '#ebe5d8', .7); P = []; r = np.random.default_rng(12); kv = [(math.sin(u) * math.cos(v), -math.cos(u) * .25 + math.sin(u) * .0, 0) for u, v in ((0, 0),)]
    sac = []
    for i in range(46):
        z = 1 - i / 46 * 1.35; t = i * 2.39996; q = math.sqrt(max(0, 1 - z * z)); x, y = q * math.cos(t), q * math.sin(t)
        if y < -.42 and z < .62: continue
        sac.append((x * .082, .012 + y * .095, .400 + z * .100, r.uniform(.020, .028)))
    def g(p):
        s = (np.abs(p[0]), p[1], p[2]); d = elips(p, (0, .010, .390), (.080, .094, .108)); d = yb(d, elips(p, (0, -.028, .335), (.056, .062, .060)), .03); d = yb(d, kapsul(p, (0, -.088, .400), (0, -.112, .362), .012, .017), .014); d = yb(d, elips(s, (.034, -.076, .422), (.030, .016, .009)), .012); d = yc(d, elips(s, (.032, -.092, .400), (.020, .014, .010)), .014); d = yb(d, elips(s, (.032, -.074, .399), (.016, .014, .010)), .004)
        d = yb(d, elips(p, (0, -.090, .328), (.024, .012, .007)), .007); d = yb(d, elips(p, (0, -.086, .314), (.019, .012, .007)), .007); d = yb(d, elips(p, (0, -.078, .286), (.026, .022, .020)), .015); d = yb(d, elips(s, (.082, .010, .385), (.010, .020, .028)), .008)
        d = yb(d, birlestir([kure(p, c[:3], c[3]) for c in sac], .008), .010); d = yb(d, kapsul(p, (0, .020, .300), (0, .020, .200), .052, .058), .03); o = elips(p, (0, .020, .140), (.170, .092, .090)); o = yk(o, f32(.098) - p[2], .010); d = yb(d, o, .045); d = yb(d, simit(don(tasi(p, 0, .0, .205), 'x', 14), (0, 0, 0), .085, .012), .02); return d
    P.append(yont('g', g, (-.19, -.13, .08), (.19, .14, .54), .0052, a)); P.append(torna('kaide', kopya([(.0, 0), (.088, 0), (.092, .010), (.080, .024), (.052, .040), (.050, .070), (.066, .086), (.074, .104)], n=5) + [(0, .108)], a, seg=36))
    return tekle('bust', P)


def kitaplar():
    P = []; h = 0
    for i, (en, boy, k, r, a) in enumerate(((.27, .20, .046, '#7b2f2a', 4), (.25, .185, .036, '#2d5d63', -7), (.26, .19, .050, '#b9822c', 9), (.22, .165, .030, '#3e4f38', -14), (.23, .17, .040, '#33406b', 6), (.19, .14, .028, '#a43c2c', -20))):
        kitap(P, 0, 0, h, en, boy, k, r, a); b = math.radians(a)
        for u in (-.30, .30): x, y = u * en, -boy / 2 - .0008; P.append(kutu_ag('yaldiz', (x * math.cos(b) - y * math.sin(b), x * math.sin(b) + y * math.cos(b), h + k / 2), (.006, .0010, k / 2 - .003), PIR(), 0, 1, (0, 0, a)))
        h += k
    return tekle('kitaplar', P)


def portmanto():
    """Ahşap portmanto; üstünde şapka ve atkı."""
    P = []; c = CEV(); b = PIR(); H = 1.74
    P.append(torna('direk', kopya([(.030, .10), (.034, .16), (.022, .20), (.022, .90), (.030, .95), (.020, 1.00), (.018, H - .10), (.030, H - .06), (.014, H - .03), (.026, H), (0, H + .035)], n=5), c, seg=18))
    for i in range(4):
        t = i * math.pi / 2 + .785; u = Vector((math.cos(t), math.sin(t), 0)); f = lambda r, z: tuple(u * r + Vector((0, 0, z)))
        P.append(boru('ayak', kopya([f(.02, .20), f(.09, .15), f(.17, .05), f(.24, .018)], n=6), .017, c, 10, r_fn=lambda t: 1.1 - .3 * t)); P.append(boru('kol', kopya([f(.012, H - .20), f(.09, H - .24), f(.155, H - .19), f(.165, H - .11)], n=6), .010, c, 10)); P.append(torna('uc', kopya([(0, -.014), (.015, -.006), (.015, .006), (0, .014)], n=3), b, f(.165, H - .105), 12))
        P.append(boru('kol2', kopya([f(.012, H - .46), f(.075, H - .49), f(.105, H - .43)], n=5), .008, c, 8))
    s = malzeme('sapka', '#6b5a48', .9); o = torna('sapka', kopya([(.165, .004), (.160, .0), (.100, .006), (.092, .020), (.086, .085), (.060, .108), (0, .098)], n=5), s, (.115, -.115, H - .085), 32, (.35, -.35, 1)); P.append(o); P.append(torna('band', [(.092, .018), (.0955, .022), (.0925, .046), (.090, .048)], malzeme('kirmizi-boya', '#c8321f', .4), (.115, -.115, H - .085), 32, (.35, -.35, 1)))
    k = malzeme('atki', '#c9713a', .95); k2 = malzeme('atki2', '#f0dfb8', .95); t = math.pi * 1.25; u = Vector((math.cos(t), math.sin(t), 0)); w = Vector((-u.y, u.x, 0))
    for l, y in ((.52, .010), (.40, -.026)):                                     # kancadan iki uca sarkan atkı
        v = []; Z = np.linspace(0, l, 26)
        for z in Z:
            for j in range(6): q = u * (.158 + y * min(1, z * 9 + .15) + .006 * math.sin(z * 11 + j)) + w * ((j / 5 - .5) * (.085 + .05 * z)); v.append((q.x, q.y, H - .150 - z + .012 * (1 - abs(j / 2.5 - 1))))
        o = ag('atki', v, [(i * 6 + j, i * 6 + j + 1, (i + 1) * 6 + j + 1, (i + 1) * 6 + j) for i in range(25) for j in range(5)], k); o.data.materials.append(k2)
        for i, f in enumerate(o.data.polygons): f.material_index = int((i // 5) % 6 in (2, 3))
        m = o.modifiers.new('k', 'SOLIDIFY'); m.thickness = .014; P.append(o)
    return tekle('portmanto', P)


# ---------- Türk evinin vazgeçilmezleri ----------
def damacana():
    """Üstünde pompasıyla mavi damacana."""
    P = []; m = malzeme('damacana', '#4f9fd6', .10); k = malzeme('beyaz-esya', '#eceae2', .28); s = KOYU(); pr = [(0, .0), (.120, 0), (.134, .010), (.137, .024)]
    for z in (.075, .155, .235): pr += [(.137, z - .020), (.129, z - .008), (.129, z + .008), (.137, z + .020)]
    pr += [(.137, .285), (.132, .315), (.100, .365), (.050, .395), (.034, .408), (.033, .430)]
    P.append(torna('g', pr, m, seg=40)); P.append(torna('su', [(.1375, .262), (.1382, .264), (.1382, .270), (.1375, .272)], malzeme('su2', '#bfe6ea', .05), seg=40))
    P.append(torna('kap', kopya([(.038, .418), (.042, .424), (.042, .448), (.030, .458), (.024, .478), (.030, .486), (.030, .520), (.020, .532), (0, .536)], n=3), k, seg=28)); P.append(torna('bas', kopya([(.016, .530), (.016, .560), (.034, .566), (.034, .578), (0, .584)], n=3), s, seg=24))
    P.append(boru('musluk', kopya([(0, -.026, .505), (0, -.090, .512), (0, -.118, .500), (0, -.122, .465)], n=6), .0095, k, 12)); P.append(torna('ag', [(.0125, 0), (.0125, .018)], s, (0, -.122, .455), 14))
    return tekle('damacana', P)


def pazar_arabasi():
    """Ekose kumaşlı, içinden pırasa çıkan pazar arabası."""
    P = []; k = malzeme('ekose1', '#b8302b', .9); k2 = malzeme('ekose2', '#26375e', .9); k3 = malzeme('ekose3', '#efe2bd', .9); d = KROM(); s = KOYU(); W, D, H = .32, .24, .56; z0 = .10
    o = yont('torba', lambda p: kutu(p, (0, 0, z0 + H / 2), (W / 2, D / 2, H / 2), .045) + f32(.006) * np.sin(p[2] * f32(17) + p[0] * f32(9)), (-.19, -.15, .08), (.19, .15, .69), .0055, k); P.append(o); o.data.materials.append(k2); o.data.materials.append(k3)
    def ekose(c, n):
        u = c.x if abs(n.y) > .6 else c.y if abs(n.x) > .6 else c.x; a, b = (u + 5) % .13, (c.z + 5) % .13
        return 1 if a < .040 or b < .040 else 2 if .076 < a < .086 or .076 < b < .086 else 0
    for f in o.data.polygons: f.material_index = ekose(f.center, f.normal)
    P.append(kutu_ag('cep', (0, -D / 2 - .012, z0 + .16), (.105, .012, .085), k2, .010, 2)); P.append(kutu_ag('cepk', (0, -D / 2 - .0135, z0 + .238), (.108, .013, .008), k3, .004, 1))
    for x in (-1, 1): P.append(boru('demir', kopya([(x * .125, D / 2 + .012, .06), (x * .125, D / 2 + .020, .50), (x * .118, D / 2 + .040, .84), (x * .095, D / 2 + .075, .92)], n=6), .009, d, 10)); P.append(torna('teker', kopya([(.020, -.016), (.066, -.014), (.076, -.008), (.076, .008), (.066, .014), (.020, .016)], n=3), s, (x * .172, D / 2 - .010, .076), 28, (x, 0, 0))); P.append(torna('jant', [(0, .020), (.030, .018), (.046, .015), (.048, .010)], d, (x * .172, D / 2 - .010, .076), 24, (x, 0, 0)))
    P.append(boru('tutma', [(-.095, D / 2 + .075, .92), (.095, D / 2 + .075, .92)], .014, s, 12)); P.append(boru('mil', [(-.165, D / 2 - .010, .076), (.165, D / 2 - .010, .076)], .007, d, 8)); P.append(boru('ayak', [(-.10, -D / 2 + .03, .11), (-.10, -D / 2 + .02, .008), (.10, -D / 2 + .02, .008), (.10, -D / 2 + .03, .11)], .008, d, 8))
    b = malzeme('pirasa', '#f2efd8', .5); y = malzeme('pirasa2', '#4d8a45', .6)
    for i, (x, yy, a) in enumerate(((-.07, .02, -10), (-.03, -.03, -3), (.02, .03, 6))):
        u = Vector((math.sin(math.radians(a)), -.10, 1)).normalized(); q = Vector((x, yy, z0 + H - .06)); P.append(torna('pi', [(.015, 0), (.015, .16), (.017, .18)], b, tuple(q), 12, u))
        for j in range(5): t = j * 1.257; P.append(boru('yap', kopya([tuple(q + u * .16), tuple(q + u * .25 + Vector((math.cos(t) * .022, math.sin(t) * .022, 0))), tuple(q + u * .32 + Vector((math.cos(t) * .065, math.sin(t) * .065, -.005)))], n=5), .011, y, 6, r_fn=lambda t: 1.1 - .85 * t))
    P.append(yont('ekmek', lambda p: kapsul(p, (.095, -.010, z0 + H - .04), (.135, -.035, z0 + H + .17), .040, .034), (.04, -.09, .55), (.19, .05, .90), .006, malzeme('kabuk2', '#c98842', .75)))
    return tekle('pazar_arabasi', P)


def davul_firin():
    """Üç ayaklı davul fırın: kapağında yuvarlak cam, üstünde termometre."""
    P = []; a = malzeme('aluminyum', '#c3c6c6', .34, 1); s = KOYU(); k = EMAYE('kirmizi', '#c2352b'); z0 = .20; R = .265
    P.append(torna('g', kopya([(0, z0), (R - .015, z0), (R, z0 + .012), (R, z0 + .300), (R - .010, z0 + .312)], n=3), a, seg=48))
    for z in (z0 + .075, z0 + .235): P.append(torna('bogum', kopya([(R - .002, z - .010), (R + .008, z), (R - .002, z + .010)], n=3), a, seg=48))
    P.append(torna('kapak', kopya([(R + .012, z0 + .300), (R + .014, z0 + .326), (R - .02, z0 + .345), (.150, z0 + .372), (0, z0 + .382)], n=5), a, seg=48)); P.append(torna('cam', kopya([(.128, z0 + .376), (.122, z0 + .386), (0, z0 + .392)], n=4), malzeme('ekran', '#26332f', .10), seg=36)); P.append(torna('camc', kopya([(.124, z0 + .374), (.134, z0 + .384), (.122, z0 + .390)], n=3), s, seg=36))
    P.append(boru('kulp', kopya([(-.055, -.170, z0 + .366), (-.045, -.182, z0 + .405), (.045, -.182, z0 + .405), (.055, -.170, z0 + .366)], n=5), .011, s, 12)); P.append(torna('termo', kopya([(.034, 0), (.036, .008), (.030, .012), (0, .012)], n=3), malzeme('kadran', '#f3e6c4', .45), (0, .185, z0 + .360), 24, (0, -.10, 1)))
    for i in (-1, 1): P.append(boru('yan', kopya([(i * (R - .002), -.05, z0 + .180), (i * (R + .045), -.04, z0 + .180), (i * (R + .045), .04, z0 + .180), (i * (R - .002), .05, z0 + .180)], n=5), .011, s, 12))
    P.append(kutu_ag('panel', (0, -R - .004, z0 + .050), (.080, .012, .034), k, .010, 3)); P.append(torna('ayar', kopya([(.022, 0), (.022, .012), (.016, .020), (0, .021)], n=3), s, (-.034, -R - .014, z0 + .050), 20, (0, -1, 0))); P.append(torna('isik', kopya([(.011, 0), (.010, .006), (0, .009)], n=3), malzeme('lamba', '#ff9a3c', .3), (.040, -R - .014, z0 + .050), 14, (0, -1, 0)))
    for i in range(3): t = math.radians(-90 + i * 120 + 60); P.append(boru('ayak', [((R - .05) * math.cos(t), (R - .05) * math.sin(t), z0 + .010), ((R - .02) * math.cos(t), (R - .02) * math.sin(t), .0)], .016, s, 12, r_fn=lambda t: 1.15 - .4 * t)); P.append(torna('lastik', kopya([(.0, 0), (.020, .002), (.020, .016), (.012, .024)], n=2), s, ((R - .02) * math.cos(t), (R - .02) * math.sin(t), 0), 14))
    return tekle('davul_firin', P)


def legen():
    """Kırmızı plastik leğen, içinde köpük ve bez."""
    P = []; r = PLASTIK('legen', '#d8372f'); r2 = PLASTIK('legen2', '#c22c26'); b = malzeme('kopuk', '#f6f8f8', .6); k = malzeme('bez', '#4f9fd6', .9); n = 14
    pr = kopya([(0, 0), (.190, 0), (.200, .010), (.216, .070), (.246, .160)], n=5) + [(.262, .164), (.268, .172), (.262, .180), (.246, .178)]; P.append(torna('dis', pr, r, seg=48)); P.append(torna('ic', [(.244, .176), (.212, .072), (.194, .016), (0, .012)], r2, seg=48))
    for i in (-1, 1): P.append(kutu_ag('kulp', (i * .282, 0, .172), (.026, .055, .008), r, .008, 2))
    P.append(torna('su', [(.232, .128), (0, .130)], malzeme('su2', '#bfe6ea', .05), seg=40)); g = np.random.default_rng(3); T = [(g.uniform(-.13, .13), g.uniform(-.13, .13), g.uniform(.022, .050)) for _ in range(20)]
    P.append(yont('kopuk', lambda p: np.maximum(birlestir([kure(p, (x, y, .130), q) for x, y, q in T], .012), f32(.124) - p[2]), (-.20, -.20, .11), (.20, .20, .20), .006, b)); P.append(yont('bez', lambda p: birlestir([kapsul(p, (.10, .02, .150), (.262, .055, .190), .026, .020), kapsul(p, (.262, .055, .190), (.285, .062, .085), .020, .024)], .02) + f32(.004) * np.sin(p[1] * f32(160)), (.05, -.03, .04), (.33, .13, .23), .006, k))
    return tekle('legen', P)


def camasirlik():
    """Açılmış çamaşırlık; çoraplar ve havlu asılı."""
    P = []; k = KROM(); s = KOYU(); W, H = .80, .92; b = malzeme('beyaz-esya', '#eceae2', .28)
    for x in (-1, 1):
        for y in (-1, 1): P.append(boru('ayak', [(x * W / 2, y * .20, .008), (x * W / 2, -y * .16, H)], .0095, b, 10)); P.append(torna('uc', [(0, 0), (.014, .002), (.014, .030)], s, (x * W / 2, y * .20, 0), 12))
        P.append(boru('ust', [(x * W / 2, -.17, H), (x * W / 2, .17, H)], .0095, b, 10)); P.append(torna('mafsal', [(0, .014), (.014, .012), (.016, 0)], s, (x * (W / 2 + .006), .010, .465), 14, (x, 0, 0)))
    for i in range(6): P.append(boru('tel', [(-W / 2, -.17 + .068 * i, H), (W / 2, -.17 + .068 * i, H)], .0042, k, 6))
    P.append(boru('alt', [(-W / 2, .182, .05), (W / 2, .182, .05)], .007, b, 8)); P.append(boru('alt2', [(-W / 2, -.182, .05), (W / 2, -.182, .05)], .007, b, 8))
    def as_(ad, x, w, y, l1, l2, m, m2=None):                                   # tele asılı bez: iki yana sarkar
        nu, v = 14, []; Z = np.linspace(-l1, l2, 22); n = 9
        for z in Z:
            for j in range(n): u = (j / (n - 1) - .5) * 2; a = min(1, abs(z) / .02); v.append((x + u * w / 2, y + math.copysign(.007 * a, z) + .006 * math.sin(u * 5 + z * 12) * min(1, abs(z) * 5), H + .007 - abs(z) - .003 * (1 - a) * 0))
        q = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(Z) - 1) for j in range(n - 1)]; o = ag(ad, v, q, m); so = o.modifiers.new('k', 'SOLIDIFY'); so.thickness = .006; P.append(o)
        if m2:
            o.data.materials.append(m2)
            for i, f in enumerate(o.data.polygons): f.material_index = int((i // (n - 1)) % 5 == 1)
    as_('havlu', -.17, .34, -.17, .40, .24, malzeme('havlu', '#e8557a', .95), malzeme('havlu2', '#f7efdc', .95)); as_('gomlek', .20, .26, .034, .34, .32, malzeme('gomlek', '#5fa8c9', .95)); as_('ortu', -.18, .30, .17, .26, .40, malzeme('ortu', '#f0b92b', .95), malzeme('ortu2', '#f7efdc', .95))
    for i, (x, c) in enumerate(((.06, '#3f8f57'), (.13, '#3f8f57'), (.235, '#c8402f'), (.305, '#c8402f'))): P.append(yont('corap', lambda p, x=x: birlestir([kapsul(p, (x, -.178, H - .02), (x, -.184, H - .17), .024, .022), kapsul(p, (x, -.184, H - .19), (x - .020, -.235, H - .205), .025, .021)], .02), (x - .07, -.28, H - .25), (x + .05, -.14, H + .02), .006, malzeme('corap' + c, c, .95)))
    return tekle('camasirlik', P)


# ---------- yerinden oynamayan masa ----------
def masa():
    """Yuvarlak yemek masası; küçük eşyalar üstüne çıkar."""
    P = []; c = CEV(BOY); d = CEV(); P.append(torna('ust', kopya([(0, .720), (.500, .720), (.535, .726), (.548, .742), (.540, .756), (.525, .760)], n=5) + [(0, .760)], c, seg=56)); P.append(torna('kusak', [(.40, .670), (.42, .675), (.42, .722), (.40, .722)], c, seg=44))
    P.append(torna('govde', kopya([(.075, .10), (.095, .16), (.060, .22), (.050, .30), (.085, .42), (.070, .52), (.050, .58), (.095, .660), (.180, .690)], n=6), d, seg=28))
    for i in range(4):
        t = i * math.pi / 2 + math.pi / 4; f = lambda r, z: (r * math.cos(t), r * math.sin(t), z); P.append(boru('ayak', kopya([f(.05, .20), f(.15, .19), f(.27, .09), f(.37, .035), f(.42, .038)], n=7), .034, d, 14, r_fn=lambda t: 1.15 - .35 * t)); P.append(torna('uc', kopya([(0, 0), (.030, .004), (.030, .020), (0, .040)], n=3), PIR(), f(.405, 0), 14))
    return tekle('masa', P)


# ---------- saklananın ayağı ----------
def ayak():
    """Tombul spor ayakkabı ve çoraplı bacak; bütün eşyalar yürürken bunu giyer. Burun -Y."""
    P = []; k = malzeme('ayak-kirmizi', '#e0402f', .5); b = malzeme('ayak-beyaz', '#f6f0e2', .5); c = malzeme('ayak-corap', '#f2e6c8', .85); s = malzeme('ayak-serit', '#2f6da0', .85)
    P.append(yont('g', lambda p: yk(birlestir([elips(p, (0, -.030, .045), (.050, .085, .046)), elips(p, (0, .035, .052), (.043, .050, .052)), kapsul(p, (0, .030, .060), (0, .030, .092), .036, .034)], .025), f32(.012) - p[2], .006), (-.07, -.13, 0), (.07, .10, .14), .0045, k))
    P.append(yont('taban', lambda p: yk(elips(p, (0, -.022, .012), (.057, .104, .05)), np.abs(p[2] - f32(.011)) - f32(.011), .006), (-.07, -.14, -.01), (.07, .10, .04), .0045, b)); P.append(yont('burun', lambda p: yk(elips(p, (0, -.030, .040), (.052, .088, .046)), p[1] + f32(.080), .006), (-.06, -.13, .0), (.06, -.07, .09), .0045, b))
    for i in range(3): P.append(boru('bag', [(-.024, -.045 + i * .022, .083 + i * .009), (0, -.048 + i * .022, .092 + i * .009), (.024, -.045 + i * .022, .083 + i * .009)], .0045, b, 6))
    P.append(torna('bacak', [(.030, .10), (.027, .13), (.026, .205), (0, .207)], c, (0, .030, 0), 16)); P.append(torna('serit', [(.0272, .138), (.0284, .140), (.0284, .150), (.0272, .152)], s, (0, .030, 0), 16)); P.append(torna('serit', [(.0268, .160), (.0280, .162), (.0280, .172), (.0268, .174)], k, (0, .030, 0), 16))
    return tekle('ayak', P)


# ---------- evin kedisi ----------
def _tekir(o, k, k2, b, bol):
    """Yoğun ağı yüz yüz boyar: tekir çizgi, beyaz göğüs ve patik."""
    o.data.materials.append(k2); o.data.materials.append(b)
    for f in o.data.polygons: f.material_index = bol(f.center, f.normal)


def kedi():
    """Kedinin gövdesi ve başı; bacakları ve kuyruğu ayrı parça. Yüzü -Y."""
    P = []; k = malzeme('kedi-turuncu', '#e08a34', .8); k2 = malzeme('kedi-koyu', '#b45f1c', .8); b = malzeme('kedi-beyaz', '#fbf2e0', .8); pe = malzeme('kedi-pembe', '#f09a92', .6)
    def g(p):
        a = (np.abs(p[0]), p[1], p[2]); d = birlestir([elips(p, (0, .075, .185), (.082, .125, .083)), elips(p, (0, -.055, .190), (.074, .095, .078)), kapsul(p, (0, -.105, .215), (0, -.150, .275), .056, .050)], .05)
        d = yb(d, elips(p, (0, -.180, .315), (.092, .080, .079)), .025); d = yb(d, elips(a, (.026, -.246, .293), (.030, .026, .024)), .014)
        q = don(tasi(a, .058, -.168, .385), 'y', 16); ku = kapsul(q, (0, 0, -.030), (0, -.006, .034), .034, .008); d = yb(d, yk(ku, np.abs(q[1]) - f32(.017), .010), .012); return d
    def bol(c, n):
        if c.y < -.215 and c.z < .315 and abs(c.x) < .062: return 2             # ağız çevresi
        if c.y < -.085 and c.z < .262 and n.z < .35 and abs(c.x) < .050: return 2
        if c.z > .392 and n.y < -.75: return 2
        if c.y < -.12: return 1 if (c.z > .345 and (abs(c.x) < .008 or .022 < abs(c.x) < .034) and c.y < -.17) or (abs(c.x) > .072 and abs(((c.z * 1.0 + c.y * .3) * 36) % 1 - .5) < .20) else 0
        return 1 if abs(((c.y + .015 * math.sin(c.z * 40)) * 15) % 1 - .5) < .17 and c.z > .165 else 0
    o = yont('g', g, (-.12, -.30, .08), (.12, .23, .46), .0036, k); _tekir(o, k, k2, b, bol); P.append(o)
    P.append(yont('burun', lambda p: elips(p, (0, -.270, .309), (.011, .007, .008)), (-.02, -.28, .29), (.02, -.25, .33), .0025, pe))
    s = malzeme('kedi-biyik', '#fffdf5', .5)
    for x in (-1, 1):
        for i in (-1, 0, 1): P.append(boru('biyik', [(x * .036, -.258, .292 + i * .006), (x * .078, -.262, .294 + i * .013), (x * .118, -.250, .290 + i * .021)], .0013, s, 4))
    return tekle('kedi', P)


def kedi_bacak():
    k = malzeme('kedi-turuncu', '#e08a34', .8); b = malzeme('kedi-beyaz', '#fbf2e0', .8)
    o = yont('g', lambda p: yk(yb(kapsul(p, (0, 0, -.020), (0, 0, -.140), .031, .021), elips(p, (0, -.014, -.158), (.027, .036, .021)), .015), f32(-.172) - p[2], .004), (-.05, -.07, -.19), (.05, .05, .03), .0038, k); _tekir(o, k, k, b, lambda c, n: 2 if c.z < -.118 else 0); return tekle('kedi_bacak', [o])


def kedi_kuyruk():
    k = malzeme('kedi-turuncu', '#e08a34', .8); k2 = malzeme('kedi-koyu', '#b45f1c', .8); b = malzeme('kedi-beyaz', '#fbf2e0', .8)
    L = [(0, 0, 0), (0, .070, .030), (0, .115, .100), (0, .120, .185), (0, .085, .250)]
    o = yont('g', lambda p: birlestir([kapsul(p, L[i], L[i + 1], .021 - .001 * i) for i in range(4)], .02), (-.04, -.03, -.03), (.04, .16, .29), .0038, k); _tekir(o, k, k2, b, lambda c, n: 2 if c.z > .222 else 1 if (c.z * 22) % 1 < .36 else 0); return tekle('kedi_kuyruk', [o])


# ---------- nakliyecilerin aksesuarları (karakter.py'deki başın yerinde durur, önü -Y) ----------
def kulaklik():
    """Aceleci Cemal: müziği açık, sesleri az duyar."""
    P = []; t = malzeme('kulaklik-turuncu', '#ff7a1f', .35); s = malzeme('kulaklik-siyah', '#23201f', .6); g = malzeme('kulaklik-gri', '#c9ccd0', .3)
    for x in (-1, 1):
        q = lambda p, x=x: (p[0] * f32(x) - f32(.184), p[1] - f32(.004), p[2] - f32(1.512))
        def silindir(p, r, h, y, kay=0.):
            a = q(p); return yk(L2(a[1], a[2]) - f32(r), np.abs(a[0] - f32(kay)) - f32(h), y)
        P.append(yont('yastik', lambda p: silindir(p, .050, .013, .010, -.008), (x * .184 - .05, -.07, 1.44), (x * .184 + .05, .08, 1.59), .004, s))
        P.append(yont('kapak', lambda p: silindir(p, .046, .014, .010, .014), (x * .184 - .06, -.07, 1.44), (x * .184 + .06, .08, 1.59), .004, t))
        P.append(yont('gobek', lambda p: silindir(p, .024, .006, .005, .028), (x * .184 - .06, -.05, 1.47), (x * .184 + .06, .05, 1.55), .003, g))
    yay = [(.196 * math.cos(a), .004, 1.548 + .226 * math.sin(a)) for a in np.linspace(.02, math.pi - .02, 25)]
    P.append(boru('yay', yay, .0125, t, 10)); P.append(boru('yay-ic', [(x * .955, yy, z - .008) for x, yy, z in yay[4:-4]], .0115, s, 8))
    return tekle('kulaklik', P)


def baret():
    """Evhamlı Nuri: başına bir şey düşer diye kasketin üstüne baret takar."""
    P = []; m = malzeme('baret-sari', '#ffc21a', .32); k = malzeme('baret-kayis', '#3a3530', .7)
    def g(p):
        d = elips(p, (0, .006, 1.612), (.188, .196, .160)); rib = yk(elips(p, (0, .006, 1.612), (.190, .208, .176)), np.abs(p[0]) - f32(.020), .010)
        for x in (-.075, .075): rib = np.minimum(rib, yk(elips(p, (0, .006, 1.612), (.194, .202, .167)), np.abs(p[0] - f32(x)) - f32(.009), .006))
        d = yb(d, rib, .010); d = yk(d, f32(1.612) - p[2], .006)
        a = L2(p[0] / f32(.212), (p[1] + f32(.022)) / f32(.250)) - f32(1); sip = yk(a * f32(.21), np.abs(p[2] - f32(1.617) + f32(.35) * np.maximum(f32(-.06) - p[1], 0) ** 2 * f32(2.6)) - f32(.0065), .005)
        return yb(d, sip, .012)
    P.append(yont('g', g, (-.23, -.29, 1.585), (.23, .25, 1.80), .0042, m))
    P.append(boru('kayis', [(-.176, .01, 1.61), (-.172, -.012, 1.50), (-.128, -.050, 1.385), (0, -.075, 1.345), (.128, -.050, 1.385), (.172, -.012, 1.50), (.176, .01, 1.61)], .006, k, 6))
    return tekle('baret', P)


def gozluk():
    """Hafız Recep: yuvarlak gözlük; her eşyanın yerini bilir."""
    P = []; m = malzeme('gozluk-altin', '#e0b04a', .22, 1); k = malzeme('gozluk-kemik', '#4a2c1c', .4)
    for x in (-1, 1):
        P.append(boru('halka', [(x * .055 + .037 * math.cos(a), -.176 + .010 * abs(math.cos(a)) * (1 if x * math.cos(a) > 0 else 0), 1.545 + .037 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 28, endpoint=False)], .0046, m, 8, True))
        P.append(boru('sap', [(x * .092, -.166, 1.552), (x * .150, -.120, 1.556), (x * .172, -.02, 1.556), (x * .170, .035, 1.535)], .0042, k, 6))
    P.append(boru('kopru', [(-.019, -.178, 1.552), (0, -.186, 1.560), (.019, -.178, 1.552)], .0044, m, 8))
    return tekle('gozluk', P)


def gunes_gozlugu():
    """Kurnaz Şaban: nereye baktığı belli olmasın diye."""
    P = []; c = malzeme('gunes-cam', '#101216', .06); k = malzeme('gunes-cerceve', '#1b1715', .3); m = malzeme('gunes-mentese', '#d8b45a', .25, 1)
    for x in (-1, 1):
        def cam(p, sis=0., ince=.0055):
            a = p[0] * f32(x) - f32(.056); z = p[2] - f32(1.543); dar = f32(.043) + f32(.16) * z
            q = np.maximum(np.abs(a - f32(.05) * z) - dar, np.abs(z) - f32(.029)); return yk(q - f32(sis), np.abs(p[1] + f32(.180) - f32(1.4) * np.maximum(a, 0) ** 2 * f32(3)) - f32(ince), .006)
        P.append(yont('cerceve', lambda p: yc(cam(p, .006, .0060), cam(p, -.0015, .02), .002), (x * .056 - .07, -.21, 1.49), (x * .056 + .07, -.13, 1.60), .0028, k)); P.append(yont('cam', lambda p: cam(p, .000, .0030), (x * .056 - .07, -.21, 1.49), (x * .056 + .07, -.13, 1.60), .0028, c))
        P.append(boru('sap', [(x * .108, -.168, 1.560), (x * .152, -.118, 1.562), (x * .173, -.02, 1.560), (x * .171, .035, 1.538)], .0058, k, 6)); P.append(kutu_ag('mentese', (x * .108, -.171, 1.561), (.005, .003, .004), m, .001))
    P.append(boru('kopru', [(-.018, -.182, 1.556), (0, -.190, 1.562), (.018, -.182, 1.556)], .0062, k, 8))
    return tekle('gunes_gozlugu', P)


HEPSI2 = {f.__name__: f for f in (caydanlik, semaver, tencere, tost, vazo, televizyon, radyo, masa_lambasi, gramofon, dunya, telefon, calar_saat, kupa, bavul, gitar, sandalye, puf, ordek, ayi, kumbara, top, sallanan_at, klozet, camasir, buzdolabi, supurge, koni, cuce, kova, pompa, kaktus, vantilator, akvaryum, semsiyelik, fici, bust, kitaplar, portmanto, damacana, pazar_arabasi, davul_firin, legen, camasirlik, masa, ayak, kedi, kedi_bacak, kedi_kuyruk, kulaklik, baret, gozluk, gunes_gozlugu)}
if __name__ == '__main__':
    import sys, time
    ad = sys.argv[sys.argv.index('--') + 1:]; cik = ad[0]; sec = ad[1:] or list(HEPSI2); temizle(); x = 0.; y = 0; L = []
    for k in sec:
        t = time.time(); o = HEPSI2[k](); b = [Vector(c) for c in o.bound_box]; en = max(v.x for v in b) - min(v.x for v in b); boy = max(v.z for v in b); z = min(v.z for v in b)
        print('ESYA', k, len(o.data.polygons), 'en %.2f derin %.2f boy %.2f alt %.3f' % (en, max(v.y for v in b) - min(v.y for v in b), boy, z), round(time.time() - t, 1)); L.append((o, en, boy))
    top_en = sum(e + .12 for _, e, _ in L); x = -top_en / 2; by = max(b for *_, b in L)
    for o, e, b in L: m = [Vector(c) for c in o.bound_box]; o.location = (x + e / 2 - (max(v.x for v in m) + min(v.x for v in m)) / 2, 0, 0); o.rotation_euler = (0, 0, math.radians(-14)); x += e + .12
    h = max(by, top_en * .30); kare(cik, (0, -top_en * 1.55 - .6, h * 1.05 + .25), (0, 0, by * .46), 50, (1500, int(1500 * max(.30, min(.62, (by * 1.25 + .12) / top_en)))), 40)
