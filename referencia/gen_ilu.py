"""Gera as ilustracoes (bonequinhos animados em SVG) de cada exercicio.
Uso: python3 gen_ilu.py <saida.json> <preview.html>
Coordenadas de trabalho: x para a direita, y para cima, chao em y=0.
"""
import json
import math
import sys

W, H, GY = 240, 160, 146
L = dict(T=44, U=27, F=26, TH=37, SH=36, FT=13, NK=16, HR=9.5)


def V(a, l=1.0):
    r = math.radians(a)
    return (l * math.cos(r), l * math.sin(r))


def add(p, q):
    return (p[0] + q[0], p[1] + q[1])


def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def lerp(a, b, t):
    out = {}
    for k, va in a.items():
        vb = b.get(k, va)
        if isinstance(va, (int, float)):
            out[k] = va + (vb - va) * t
        elif k == 'anchor':
            out[k] = (va[0], (va[1][0] + (vb[1][0] - va[1][0]) * t, va[1][1] + (vb[1][1] - va[1][1]) * t))
        else:
            out[k] = va
    return out


def solve(p):
    tk, sk, ftk = p.get('tk', 1), p.get('sk', 1), p.get('ftk', 1)
    thv = V(p['th'], L['TH'] * tk)
    shv = V(p['sh'], L['SH'] * sk)
    ftv = V(p['ft'], L['FT'] * ftk)
    kind, pt = p['anchor']
    hw = p.get('hw', 0)
    if kind == 'hip':
        hip = pt
    elif kind == 'ankle':
        hip = sub(sub(pt, shv), thv)
    else:  # toe
        hip = sub(sub(sub(pt, ftv), shv), thv)
    hipR = add(hip, (hw, 0))
    knee = add(hipR, thv)
    ankle = add(knee, shv)
    toe = add(ankle, ftv)
    sh = add(hip, V(p['torso'], L['T']))
    head = add(sh, V(p.get('neck', p['torso']), L['NK']))
    sw = p.get('sw', 0)
    shR = add(sh, (sw, 0))
    el = add(shR, V(p['ua'], L['U'] * p.get('uk', 1)))
    hand = add(el, V(p['fa'], L['F'] * p.get('fk', 1)))
    pts = dict(hip=hip, knee=knee, ankle=ankle, toe=toe, sh=sh, head=head, el=el, hand=hand)
    subs = [[toe, ankle, knee, hipR]]
    if 'th2' in p:
        hipL = sub(hip, (hw, 0))
        knee2 = add(hipL, V(p['th2'], L['TH'] * tk))
        ankle2 = add(knee2, V(p['sh2'], L['SH'] * sk))
        toe2 = add(ankle2, V(p['ft2'], L['FT'] * ftk))
        subs.append([toe2, ankle2, knee2, hipL])
        subs.append([hipL, hipR])
    subs.append([hip, sh])
    if sw:
        subs.append([sub(sh, (sw, 0)), shR])
    subs.append([shR, el, hand])
    if 'ua2' in p:
        shL = sub(sh, (sw, 0))
        el2 = add(shL, V(p['ua2'], L['U'] * p.get('uk2', p.get('uk', 1))))
        hand2 = add(el2, V(p['fa2'], L['F'] * p.get('fk2', 1)))
        subs.append([shL, el2, hand2])
        pts['hand2'] = hand2
    pts['_body'] = subs
    return pts


# ---------- exercicios ----------
def spec_a1():
    a = dict(anchor=('hip', (0, 26)), torso=140, th=95, sh=-5, ft=135, ua=300, fa=335)
    b = dict(a, th=55, sh=35)

    def static(P):
        hip = P[0]['hip']
        base = add(add(hip, V(230, 8)), V(140, -6))
        r0 = add(hip, (8, -24))
        r1 = add(r0, V(45, 122))
        return [('L', 'eq', [base, add(base, V(140, 70))]),
                ('L', 'eq', [base, add(base, V(25, 24))]),
                ('L', 'eqt', [r0, r1, (r1[0], 0)])]

    def moving(P, poses):
        c = add(P[0]['ankle'], V(45, 6))
        return [('L', 'plat', [add(c, V(135, -21)), add(c, V(135, 26))]),
                ('C', 'peso', add(add(c, V(45, 13)), V(135, 2)), 11)]
    return [(a, b)], static, moving


def spec_a2():
    a = dict(anchor=('hip', (0, 46)), torso=180, th=-10, sh=270, ft=0, ua=100, uk=-0.5, fa=90)
    b = dict(a, uk=1)

    def static(P):
        return [('L', 'eq', [(-68, 39), (12, 39)]),
                ('L', 'eqt', [(-56, 39), (-56, 0)]), ('L', 'eqt', [(2, 39), (2, 0)])]

    def moving(P, poses):
        h = P[0]['hand']
        return [('L', 'pesoL', [add(h, (-9, 0)), add(h, (9, 0))])]
    return [(a, b)], static, moving


def spec_a3():
    a = dict(anchor=('hip', (0, 30)), torso=78, th=8, sh=-40, ft=75, ua=-22, fa=-8)
    b = dict(a, torso=97, ua=-145, fa=-12)
    pul = (104, 56)

    def static(P):
        return [('L', 'eq', [(-14, 23), (20, 23)]), ('L', 'eqt', [(3, 23), (3, 0)]),
                ('L', 'eq', [(72, 8), (77, 32)]),
                ('L', 'eq', [(112, 0), (112, 72)]), ('L', 'eqt', [pul, (112, 56)]),
                ('C', 'eqf', pul, 4.5)]

    def moving(P, poses):
        return [('L', 'mv', [P[0]['hand'], pul]), ('C', 'pega', P[0]['hand'], 3.5)]
    return [(a, b)], static, moving


def spec_a4():
    a = dict(anchor=('hip', (0, 45)), torso=180, th=0, sh=-6, ft=-91, ua=215, fa=255)
    b = dict(a, sh=105, ft=20)

    def static(P):
        return [('L', 'eq', [(-72, 38), (34, 38)]),
                ('L', 'eqt', [(-58, 38), (-58, 0)]), ('L', 'eqt', [(22, 38), (22, 0)])]

    def moving(P, poses):
        rol = add(P[0]['ankle'], V(poses[0]['sh'] + 90, 9))
        return [('L', 'mv', [(37, 40), rol]), ('C', 'peso', rol, 6)]
    return [(a, b)], static, moving


def spec_a5():
    a = dict(anchor=('hip', (0, 41)), torso=90, sw=11, hw=6, th=285, tk=.25, sh=270, sk=.8, ft=-20, ftk=.6,
             th2=255, sh2=270, ft2=200, ua=-20, fa=90, ua2=200, fa2=90)
    b = dict(a, ua=70, fa=85, ua2=110, fa2=95)

    def static(P):
        return [('L', 'eq', [(-26, 34), (26, 34)]),
                ('L', 'eqt', [(-20, 34), (-20, 0)]), ('L', 'eqt', [(20, 34), (20, 0)])]

    def moving(P, poses):
        h1, h2 = P[0]['hand'], P[0]['hand2']
        return [('L', 'pesoL', [add(h1, (-8, 0)), add(h1, (8, 0))]),
                ('L', 'pesoL', [add(h2, (-8, 0)), add(h2, (8, 0))])]
    return [(a, b)], static, moving


def spec_a6():
    a = dict(anchor=('ankle', (0, 11)), torso=9.5, neck=5, th=189.5, sh=189.5, ft=250, ua=270, fa=0)
    return [(a, a)], (lambda P: []), (lambda P, poses: [])


def spec_a7():
    # rosca direta: cotovelo parado ao lado do corpo, antebraco sobe e desce
    a = dict(anchor=('ankle', (0, 4)), torso=90, th=270, sh=270, ft=0, ua=276, fa=300)
    b = dict(a, fa=408)

    def moving(P, poses):
        return [('C', 'peso', P[0]['hand'], 7.5)]
    return [(a, b)], (lambda P: []), moving


def triceps(barra):
    def spec():
        a = dict(anchor=('ankle', (0, 4)), torso=84, th=270, sh=270, ft=0, ua=278, fa=50)
        b = dict(a, fa=-72)
        pul = (32, 142)

        def static(P):
            return [('L', 'eq', [(48, 0), (48, 146), (32, 146)]), ('C', 'eqf', pul, 4.5)]

        def moving(P, poses):
            h = P[0]['hand']
            return [('L', 'mv', [h, pul]), ('C', 'peso' if barra else 'pega', h, 4.5 if barra else 3.5)]
        return [(a, b)], static, moving
    return spec


spec_a8 = triceps(False)
spec_b9 = triceps(True)


def spec_b1():
    # cadeira flexora: sentado com as costas no encosto, pernas dobram para baixo do assento
    a = dict(anchor=('hip', (0, 46)), torso=100, th=0, sh=-8, ft=77, ua=285, fa=330)
    b = dict(a, sh=-105, ft=-20)

    def static(P):
        hip = P[0]['hip']
        base = add(add(hip, V(190, 8)), V(100, -4))
        return [('L', 'eq', [base, add(base, V(100, 66))]),
                ('L', 'eq', [(-10, 39), (30, 39)]), ('L', 'eqt', [(8, 39), (8, 0)]),
                ('C', 'eqf', (27, 57), 5.5)]

    def moving(P, poses):
        rol = add(P[0]['ankle'], V(poses[0]['sh'] - 90, 9))
        return [('L', 'mv', [(37, 40), rol]), ('C', 'peso', rol, 6)]
    return [(a, b)], static, moving


def spec_b2():
    a = dict(anchor=('hip', (0, 41)), torso=96, th=0, sh=270, ft=0, ua=82, uk=1, fa=84)
    b = dict(a, torso=104, uk=-1, fa=60)
    pul = (2, 152)

    def static(P):
        return [('L', 'eq', [(-12, 34), (18, 34)]), ('L', 'eqt', [(3, 34), (3, 0)]),
                ('L', 'eq', [(62, 0), (62, 157), (-4, 157)]), ('C', 'eqf', pul, 4.5),
                ('L', 'eqt', [(30, 53), (62, 53)]), ('C', 'eqf', (30, 53), 5.5)]

    def moving(P, poses):
        return [('L', 'mv', [P[0]['hand'], pul]), ('C', 'peso', P[0]['hand'], 5)]
    return [(a, b)], static, moving


def spec_b3():
    # hack squat: costas no encosto inclinado, que desliza no trilho; pes fixos na plataforma
    a = dict(anchor=('ankle', (0, 8)), torso=112, th=292, sh=292, ft=22, ua=250, uk=.6, fa=80)
    b = dict(a, th=344.8, sh=237)
    hip_a = solve(a)['hip']
    r0 = add(add(hip_a, V(202, 17)), V(112, -72))
    base = add((0, 8), V(-68, 6))

    def static(P):
        ponta = add(base, V(22, 26))
        return [('L', 'eqt', [r0, add(r0, V(112, 150))]),
                ('L', 'eq', [add(base, V(22, -8)), ponta]),
                ('L', 'eqt', [ponta, (ponta[0], 0)])]

    def moving(P, poses):
        pb = add(add(P[0]['hip'], V(202, 8)), V(112, -6))
        topo = add(pb, V(112, 16))
        return [('L', 'plat', [pb, add(pb, V(112, 68))]),
                ('L', 'mv', [topo, add(topo, V(202, 9))]),
                ('C', 'peso', add(topo, V(202, 16)), 9)]
    return [(a, b)], static, moving


def spec_b4():
    a = dict(anchor=('hip', (0, 41)), torso=118, th=-5, sh=270, ft=0, ua=32, uk=-0.5, fa=32)
    b = dict(a, uk=0.95)
    piv = (-14.7, 131)

    def static(P):
        hip = P[0]['hip']
        base = add(add(hip, V(208, 8)), V(118, -4))
        return [('L', 'eq', [base, add(base, V(118, 66))]),
                ('L', 'eq', [(-10, 34), (20, 34)]), ('L', 'eqt', [(4, 34), (4, 0)]),
                ('L', 'eqt', [(-54, 0), (-54, 131), piv]), ('C', 'eqf', piv, 4.5)]

    def moving(P, poses):
        return [('L', 'mv', [piv, P[0]['hand']]), ('C', 'pega', P[0]['hand'], 4.5)]
    return [(a, b)], static, moving


def spec_b5():
    # elevacao lateral, vista de frente: bracos sobem para os lados ate a altura dos ombros
    a = dict(anchor=('hip', (0, 77)), torso=90, sw=11, hw=6, th=272, sh=270, ft=-10, ftk=.6,
             th2=268, sh2=270, ft2=190, ua=282, fa=278, ua2=258, fa2=262)
    b = dict(a, ua=352, fa=356, ua2=188, fa2=184)

    def moving(P, poses):
        return [('C', 'peso', P[0]['hand'], 6.5), ('C', 'peso', P[0]['hand2'], 6.5)]
    return [(a, b)], (lambda P: []), moving


def spec_b8():
    # rosca alternada: um braco sobe enquanto o outro desce
    a = dict(anchor=('ankle', (0, 4)), torso=90, th=270, sh=270, ft=0, ua=276, fa=300, ua2=274, fa2=408)
    b = dict(a, fa=408, fa2=300)

    def moving(P, poses):
        return [('C', 'peso', P[0]['hand'], 6.5), ('C', 'peso', P[0]['hand2'], 6.5)]
    return [(a, b)], (lambda P: []), moving


def spec_b6():
    a = dict(anchor=('toe', (0, 16)), torso=90, th=270, sh=270, ft=18, ua=270, fa=270)
    b = dict(a, ft=-48)

    def static(P):
        return [('P', 'eqf', [(-5, 16), (40, 16), (40, 0), (-5, 0)])]

    def moving(P, poses):
        h = P[0]['hand']
        return [('L', 'pesoL', [add(h, (-7, 0)), add(h, (7, 0))])]
    return [(a, b)], static, moving


def spec_b7():
    # abdominal supra: deitado, joelhos dobrados, so os ombros saem do chao
    a = dict(anchor=('hip', (0, 7)), torso=178, neck=172, th=50, sh=290, ft=0, ua=128, uk=.7, fa=238, fk=.7)
    b = dict(a, torso=150, neck=138, ua=100, fa=210)

    def static(P):
        return [('L', 'eqt', [(-72, 1), (46, 1)])]
    return [(a, b)], static, (lambda P, poses: [])


SPECS = [
    ('a1', 'Leg press', spec_a1), ('a2', 'Dumbbell bench press', spec_a2),
    ('a3', 'Close-grip lat pulldown', spec_b2), ('a4', 'Lying leg curl', spec_a4),
    ('a5', 'Seated dumbbell shoulder press', spec_a5), ('a6', 'Front plank', spec_a6),
    ('a7', 'Barbell curl', spec_a7), ('a8', 'Triceps rope pushdown', spec_a8),
    ('b1', 'Seated leg curl', spec_b1), ('b2', 'Lat pulldown', spec_b2), ('b3', 'Hack squat', spec_b3),
    ('b4', 'Incline machine press', spec_b4), ('b5', 'Lateral raise', spec_b5),
    ('b6', 'Standing calf raise', spec_b6), ('b7', 'Crunch', spec_b7),
    ('b8', 'Alternating dumbbell curl', spec_b8), ('b9', 'Triceps pushdown', spec_b9),
]

TOP = ('peso', 'pesoL', 'pega')
LIMITS = []


def frame(figs, static, moving, t):
    poses = [lerp(a, b, t) for a, b in figs]
    P = [solve(p) for p in poses]
    els = []
    for pt in P:
        els.append(('B', 'corpo', pt['_body']))
        els.append(('C', 'cabeca', pt['head'], L['HR']))
    return els, moving(P, poses), P


def bbox(elsets):
    xs, ys = [], []
    for els in elsets:
        for e in els:
            if e[0] == 'C':
                xs += [e[2][0] - e[3], e[2][0] + e[3]]
                ys += [e[2][1] + e[3]]
            elif e[0] == 'B':
                for sp in e[2]:
                    xs += [q[0] for q in sp]
                    ys += [q[1] for q in sp]
            else:
                xs += [q[0] for q in e[2]]
                ys += [q[1] for q in e[2]]
    return min(xs), max(xs), max(ys)


def n(v):
    s = ('%.1f' % v).rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def dpath(e, ox, S):
    def X(p):
        return n(ox + S * p[0]) + ' ' + n(GY - S * p[1])
    if e[0] == 'C':
        r = S * e[3]
        cx, cy = ox + S * e[2][0], GY - S * e[2][1]
        return 'M%s %sa%s %s 0 1 0 %s 0a%s %s 0 1 0 %s 0z' % (n(cx - r), n(cy), n(r), n(r), n(2 * r), n(r), n(r), n(-2 * r))
    subs = e[2] if e[0] == 'B' else [e[2]]
    d = ''
    for sp in subs:
        d += 'M' + 'L'.join(X(q) for q in sp)
    if e[0] == 'P':
        d += 'z'
    return d


ANIM = ('<animate attributeName="d" dur="2.8s" repeatCount="indefinite" calcMode="spline" '
        'keyTimes="0;.25;.5;.75;1" keySplines=".4 0 1 1;0 0 .6 1;.4 0 1 1;0 0 .6 1" values="%s"/>')


def build(sid, name, fn, mode='anim'):
    figs, static, moving = fn()
    fr = [frame(figs, static, moving, t) for t in (0, .5, 1)]
    st = static(fr[0][2])
    lo, hi, top = bbox([st] + [f[0] for f in fr] + [f[1] for f in fr])
    S = min(1.3, (W - 34) / (hi - lo), (GY - 14) / (top + 5))
    ox = (W - S * (lo + hi)) / 2
    LIMITS.append((sid, round(S, 2), round(ox + S * lo, 1), round(ox + S * hi, 1), round(GY - S * top, 1)))
    out = ['<svg class="ilu" style="--k:%s" viewBox="0 0 %d %d" role="img" aria-label="Exercise movement: %s">' % (n(S / 0.8), W, H, name),
           '<path class="chao" d="M14 %dH226"/>' % (GY + 3)]
    for e in st:
        out.append('<path class="%s" d="%s"/>' % (e[1], dpath(e, ox, S)))

    def emit(idx_list, src):
        for i in idx_list:
            ds = [dpath(fr[k][src][i], ox, S) for k in range(3)]
            cls = fr[0][src][i][1]
            if mode == 'A':
                out.append('<path class="%s" d="%s"/>' % (cls, ds[0]))
            elif mode == 'B':
                out.append('<path class="%s" d="%s"/>' % (cls, ds[2]))
            elif ds[0] == ds[2]:
                out.append('<path class="%s" d="%s"/>' % (cls, ds[0]))
            else:
                vals = ';'.join([ds[0], ds[1], ds[2], ds[1], ds[0]])
                out.append('<path class="%s" d="%s">%s</path>' % (cls, ds[0], ANIM % vals))

    mv = fr[0][1]
    body = fr[0][0]
    moves = any(dpath(fr[0][0][i], ox, S) != dpath(fr[2][0][i], ox, S) for i in range(len(body)))
    if mode == 'anim' and moves:  # pose final esmaecida, so aparece com movimento reduzido
        for i in range(len(body)):
            out.append('<path class="%s ghost" d="%s"/>' % (body[i][1], dpath(fr[2][0][i], ox, S)))
    emit([i for i, e in enumerate(mv) if e[1] not in TOP], 1)
    emit(range(len(body)), 0)
    emit([i for i, e in enumerate(mv) if e[1] in TOP], 1)
    out.append('</svg>')
    return ''.join(out)


CSS = """
.ilu{display:block;width:100%;height:auto;background:#EAF2FB;border-radius:18px}
.ilu path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ilu .chao{stroke:#3F5A7A;stroke-width:3;opacity:.3}
.ilu .eq{stroke:#3F5A7A;stroke-width:5.5;opacity:.5}
.ilu .eqt{stroke:#3F5A7A;stroke-width:3.5;opacity:.5}
.ilu .eqf{fill:#3F5A7A;opacity:.5}
.ilu .mv{stroke:#3F5A7A;stroke-width:3}
.ilu .plat{stroke:#3F5A7A;stroke-width:6}
.ilu .corpo{stroke:#0066B1;stroke-width:7.5}
.ilu .cabeca{fill:#0066B1}
.ilu .peso,.ilu .pega{fill:#0B1F3A}
.ilu .pesoL{stroke:#0B1F3A;stroke-width:9}
"""

if __name__ == '__main__':
    out_json, out_html = sys.argv[1], sys.argv[2]
    svgs = {sid: build(sid, name, fn) for sid, name, fn in SPECS}
    json.dump(svgs, open(out_json, 'w'), ensure_ascii=False)
    cells = ''
    for sid, name, fn in SPECS:
        cells += '<div>%s</div><div>%s</div>' % (build(sid, name, fn, 'A'), build(sid, name, fn, 'B'))
    open(out_html, 'w').write('<!DOCTYPE html><meta charset="utf-8"><style>body{margin:8px;background:#fff}'
                              '.g{display:grid;grid-template-columns:repeat(4,236px);gap:6px}' + CSS +
                              '</style><div class="g">' + cells + '</div>')
    print('ok', len(svgs), sum(len(v) for v in svgs.values()))
    for l in LIMITS[:len(SPECS)]:
        print(l)
