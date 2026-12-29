"""Gera src/lib/figures.json: os bonequinhos animados de cada exercicio do app.
Uso: python3 tools/gen_figures.py [preview.html]
Reaproveita o desenho de referencia/gen_ilu.py e acrescenta os exercicios que faltavam.
Cada elemento: [tipo, classe, quadros], com 5 quadros do inicio ao fim do movimento.
Tipos: L linha, C circulo [x, y, raio]. Classes: eq, eqt, eqf, mv, plat, still, active, head, dark, bar.
"""
import json, math, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, os.path.join(ROOT, 'referencia'))
from gen_ilu import *  # noqa
import gen_ilu as g

SEAT = dict(anchor=('hip', (0, 41)), torso=94, th=0, sh=270, ft=0)
FRONT = dict(anchor=('hip', (0, 41)), torso=90, sw=11, hw=6, th=285, tk=.25, sh=270, sk=.8, ft=-20, ftk=.6,
             th2=255, sh2=270, ft2=200)
none = lambda P, poses=None: []


def seat(back=True, ang=94):
    out = [('L', 'eq', [(-12, 34), (22, 34)]), ('L', 'eqt', [(5, 34), (5, 0)])]
    if back:
        b = add((0, 41), V(ang + 90, 8))
        out.append(('L', 'eq', [b, add(b, V(ang, 60))]))
    return out


FSEAT = [('L', 'eq', [(-26, 34), (26, 34)]), ('L', 'eqt', [(-20, 34), (-20, 0)]), ('L', 'eqt', [(20, 34), (20, 0)])]


def cross(p, ang, l):
    return [add(p, V(ang, -l)), add(p, V(ang, l))]


def horizontal_leg_press():
    a = dict(anchor=('hip', (0, 30)), torso=112, th=70, sh=-30, ft=88, ua=290, fa=330)
    b = dict(a, th=20, sh=6)
    st = [('L', 'eq', [(-14, 23), (18, 23)]), ('L', 'eqt', [(2, 23), (2, 0)]),
          ('L', 'eq', [(-9, 27), add((-9, 27), V(112, 60))]), ('L', 'eqt', [(20, 8), (100, 8)])]
    return [(a, b)], lambda P: st, lambda P, q: [
        ('L', 'plat', [add(P[0]['ankle'], (6, -14)), add(P[0]['ankle'], (6, 26))]),
        ('L', 'mv', [add(P[0]['ankle'], (6, -14)), (P[0]['ankle'][0] + 6, 8)])]


def smith_squat():
    a = dict(anchor=('ankle', (0, 4)), torso=84, th=272, sh=268, ft=0, ua=250, uk=.8, fa=63)
    b = dict(a, torso=66, th=345, sh=245)
    return [(a, b)], lambda P: [('L', 'eqt', [(4, 0), (4, 150)])], lambda P, q: [('C', 'peso', add(P[0]['sh'], (3, 3)), 8)]


def leg_extension():
    a = dict(anchor=('hip', (0, 46)), torso=100, th=0, sh=-100, ft=-12, ua=285, fa=330)
    b = dict(a, sh=-4, ft=80)
    st = [('L', 'eq', [(-10, 39), (30, 39)]), ('L', 'eqt', [(8, 39), (8, 0)]), ('L', 'eq', [(-8, 44), add((-8, 44), V(100, 64))])]

    def mv(P, q):
        rol = add(P[0]['ankle'], V(q[0]['sh'] + 90, 9))
        return [('L', 'mv', [(37, 40), rol]), ('C', 'peso', rol, 6)]
    return [(a, b)], lambda P: st, mv


def pec_deck():
    a = dict(FRONT, ua=2, uk=1, fa=88, ua2=178, uk2=1, fa2=92)
    b = dict(a, uk=-.15, uk2=-.15)
    return [(a, b)], lambda P: FSEAT, lambda P, q: [('L', 'pesoL', [add(P[0]['el'], (0, 4)), add(P[0]['hand'], (0, -2))]),
                                                    ('L', 'pesoL', [add(P[0]['hand2'], (0, -20)), add(P[0]['hand2'], (0, -2))])]


def machine_chest_press():
    a = dict(SEAT, ua=-8, uk=-.5, fa=-4)
    b = dict(a, uk=.95)
    piv = (6, 140)
    st = seat() + [('L', 'eqt', [(-46, 0), (-46, 140), piv]), ('C', 'eqf', piv, 4.5)]
    return [(a, b)], lambda P: st, lambda P, q: [('L', 'mv', [piv, P[0]['hand']]), ('C', 'pega', P[0]['hand'], 4.5)]


def lat_pulldown():
    a = dict(FRONT, ua=62, fa=72, ua2=118, fa2=108)
    b = dict(a, ua=-38, fa=70, ua2=218, fa2=110)
    pul = (0, 158)
    st = FSEAT + [('L', 'eqt', [(-46, 158), (46, 158)]), ('C', 'eqf', pul, 4.5)]

    def mv(P, q):
        h, k = P[0]['hand'], P[0]['hand2']
        return [('L', 'mv', [(0, h[1]), pul]), ('L', 'pesoL', [add(k, (-9, 0)), add(h, (9, 0))])]
    return [(a, b)], lambda P: st, mv


def underhand_pulldown():
    figs, st, _ = g.spec_b2()
    return figs, st, lambda P, q: [('L', 'mv', [P[0]['hand'], (2, 152)]), ('L', 'pesoL', cross(P[0]['hand'], 0, 6))]


def machine_pulldown():
    a = dict(SEAT, ua=78, uk=1, fa=82)
    b = dict(a, torso=98, uk=-1, fa=62)
    piv = (-44, 122)
    st = seat() + [('L', 'eqt', [(-44, 0), piv]), ('C', 'eqf', piv, 4.5), ('C', 'eqf', (28, 53), 5.5)]
    return [(a, b)], lambda P: st, lambda P, q: [('L', 'mv', [piv, P[0]['hand']]), ('C', 'peso', P[0]['hand'], 5)]


def machine_shoulder_press():
    a = dict(FRONT, ua=-20, fa=90, ua2=200, fa2=90)
    b = dict(a, ua=70, fa=85, ua2=110, fa2=95)
    st = FSEAT + [('L', 'eqt', [(-62, 0), (-62, 70)]), ('L', 'eqt', [(62, 0), (62, 70)]),
                  ('C', 'eqf', (-62, 70), 4.5), ('C', 'eqf', (62, 70), 4.5)]

    def mv(P, q):
        h, k = P[0]['hand'], P[0]['hand2']
        return [('L', 'mv', [(62, 70), h]), ('L', 'mv', [(-62, 70), k]), ('C', 'peso', h, 5), ('C', 'peso', k, 5)]
    return [(a, b)], lambda P: st, mv


def hammer_curl():
    figs, st, _ = g.spec_a7()
    return figs, st, lambda P, q: [('L', 'pesoL', cross(P[0]['hand'], q[0]['fa'] + 90, 9))]


def preacher_curl():
    a = dict(SEAT, torso=82, ua=-42, fa=-34)
    b = dict(a, fa=82)
    piv = add(add(add((0, 41), V(82, 44)), V(-42, 27)), (3, -7))
    st = seat(False) + [('L', 'eq', [add(piv, V(138, 26)), piv]), ('L', 'eqt', [add(piv, V(138, 12)), (36, 0)])]
    return [(a, b)], lambda P: st, lambda P, q: [('L', 'mv', [piv, P[0]['hand']]), ('C', 'peso', P[0]['hand'], 6)]


def overhead_triceps():
    a = dict(SEAT, ua=104, fa=236)
    b = dict(a, fa=94)
    return [(a, b)], lambda P: seat(), lambda P, q: [('L', 'pesoL', cross(P[0]['hand'], q[0]['fa'], 8))]


def machine_triceps():
    a = dict(SEAT, torso=88, ua=-28, fa=66)
    b = dict(a, fa=-36)
    piv = add(add(add((0, 41), V(88, 44)), V(-28, 27)), (3, -7))
    st = seat(False) + [('L', 'eq', [add(piv, V(152, 26)), piv]), ('L', 'eqt', [piv, (piv[0], 0)])]
    return [(a, b)], lambda P: st, lambda P, q: [('L', 'mv', [piv, P[0]['hand']]), ('C', 'peso', P[0]['hand'], 5)]


def machine_crunch():
    a = dict(SEAT, torso=96, ua=62, uk=.7, fa=96, fk=.6)
    b = dict(a, torso=52, neck=36, ua=18, fa=52)
    st = seat(False) + [('L', 'eqt', [(-34, 0), (-34, 110)]), ('L', 'eqt', [(-34, 41), (-12, 34)])]
    return [(a, b)], lambda P: st, lambda P, q: [('L', 'mv', [(-6, 46), add(P[0]['sh'], V(q[0]['torso'] + 90, 9))]),
                                                 ('C', 'peso', P[0]['hand'], 5)]


def calf_press():
    a = dict(anchor=('hip', (0, 26)), torso=140, th=50, sh=40, ft=152, ua=300, fa=335)
    b = dict(a, ft=98)
    _, st, _ = g.spec_a1()
    return [(a, b)], st, lambda P, q: [('L', 'plat', cross(add(P[0]['toe'], V(45, 6)), 135, 22)),
                                       ('C', 'peso', add(P[0]['toe'], V(45, 20)), 11)]


ALL = {
    'leg-press': g.spec_a1, 'hack-squat': g.spec_b3, 'horizontal-leg-press': horizontal_leg_press, 'smith-squat': smith_squat,
    'lying-leg-curl': g.spec_a4, 'leg-extension': leg_extension, 'seated-leg-curl': g.spec_b1,
    'db-bench-press': g.spec_a2, 'incline-machine-press': g.spec_b4, 'pec-deck': pec_deck, 'machine-chest-press': machine_chest_press,
    'lat-pulldown': lat_pulldown, 'close-grip-pulldown': g.spec_b2, 'underhand-pulldown': underhand_pulldown, 'machine-pulldown': machine_pulldown,
    'db-shoulder-press': g.spec_a5, 'lateral-raise': g.spec_b5, 'machine-shoulder-press': machine_shoulder_press,
    'barbell-curl': g.spec_a7, 'alternating-curl': g.spec_b8, 'hammer-curl': hammer_curl, 'preacher-curl': preacher_curl,
    'rope-pushdown': g.spec_a8, 'bar-pushdown': g.spec_b9, 'overhead-triceps': overhead_triceps, 'machine-triceps': machine_triceps,
    'front-plank': g.spec_a6, 'crunch': g.spec_b7, 'machine-crunch': machine_crunch,
    'standing-calf-raise': g.spec_b6, 'calf-press': calf_press,
}
CLS = dict(peso='dark', pega='dark', pesoL='bar')
N = 5


def figure(fn):
    figs, static, moving = fn()
    fr = [frame(figs, static, moving, i / (N - 1)) for i in range(N)]
    st = static(fr[0][2])
    lo, hi, top = bbox([st] + [f[0] for f in fr] + [f[1] for f in fr])
    S = min(1.3, (W - 34) / (hi - lo), (GY - 14) / (top + 5))
    ox = (W - S * (lo + hi)) / 2
    r1 = lambda v: round(v, 1)
    pt = lambda p: [r1(ox + S * p[0]), r1(GY - S * p[1])]

    def enc(es, cls=None):
        """es: o mesmo elemento em cada quadro."""
        c = cls or CLS.get(es[0][1], es[0][1])
        if es[0][0] == 'C':
            fs = [pt(e[2]) + [r1(S * e[3])] for e in es]
            k = 'C'
        else:
            fs = [[v for p in (e[2] + ([e[2][0]] if e[0] == 'P' else [])) for v in pt(p)] for e in es]
            k = 'L'
        return [k, c, fs[:1] if all(f == fs[0] for f in fs) else fs]

    out = [enc([e]) for e in st]
    mv = [[f[1][i] for f in fr] for i in range(len(fr[0][1]))]
    out += [enc(e) for e in mv if e[0][1] not in TOP]
    still, active = [], []
    for i, el in enumerate(fr[0][0]):
        if el[0] == 'C':
            still.append(enc([f[0][i] for f in fr], 'head'))
            continue
        for j, line in enumerate(el[2]):
            for b in range(len(line) - 1):
                seg = [[f[0][i][2][j][b], f[0][i][2][j][b + 1]] for f in fr]
                d0, d1 = sub(seg[0][1], seg[0][0]), sub(seg[-1][1], seg[-1][0])
                moved = math.hypot(d1[0] - d0[0], d1[1] - d0[1]) > 9
                (active if moved else still).append(enc([('L', '', s) for s in seg], 'active' if moved else 'still'))
    out += still + active + [enc(e) for e in mv if e[0][1] in TOP]
    return {'k': round(S / .8, 2), 'e': out}


data = {k: figure(f) for k, f in ALL.items()}
json.dump(data, open(os.path.join(ROOT, 'src/lib/figures.json'), 'w'), separators=(',', ':'))
print(len(data), 'figuras', os.path.getsize(os.path.join(ROOT, 'src/lib/figures.json')), 'bytes')

if len(sys.argv) > 1:
    ST = dict(eq=('#8A93A3', 5.5), eqt=('#8A93A3', 3.5), mv=('#5B6472', 3), plat=('#5B6472', 6), still=('#5B6472', 7.5),
              active=('#0066B1', 7.5), bar=('#111114', 9), eqf=('#8A93A3', 3))

    def svg(fig, i):
        o = ''
        for t, c, fs in fig['e']:
            f = fs[min(i, len(fs) - 1)]
            if t == 'C':
                col = {'head': '#5B6472', 'eqf': '#8A93A3', 'dark': '#111114'}[c]
                o += f'<circle cx="{f[0]}" cy="{f[1]}" r="{f[2]}" fill="{col}"/>'
            else:
                col, w = ST[c]
                pts = ' '.join(f'{f[j]},{f[j+1]}' for j in range(0, len(f), 2))
                o += f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="{w*fig["k"]}" stroke-linecap="round" stroke-linejoin="round"/>'
        return f'<svg viewBox="0 0 240 160" width="200"><path d="M14 149H226" stroke="#ccc" stroke-width="3"/>{o}</svg>'
    open(sys.argv[1], 'w').write('<body style="margin:4px;font:12px sans-serif;display:grid;grid-template-columns:repeat(4,410px)">' + ''.join(
        f'<div>{k}<br>{svg(v,0)}{svg(v,4)}</div>' for k, v in data.items()))
