#!/usr/bin/env python3
"""히어로 등고선 SVG 만들기: python3 scripts/contours.py > public/media/contours.svg

하나의 높이 지형(가우스 봉우리 몇 개 + 잔물결)에서 마칭 스퀘어로 등고선을 뽑는다.
- 같은 지형의 등고선이라 선끼리 겹치거나 엇갈리지 않는다.
- 조각 선분을 끝점으로 이어 붙여 한 줄로 만든다(중간에 끊기지 않게). 화면 밖까지 넉넉히 그려 선 끝은 보이지 않는다.
- Chaikin 으로 모서리를 다듬고, 좌표는 소수 첫째 자리까지만 써서 파일을 작게 둔다.
"""
import math

W, H = 1440, 1000
PAD = 80  # 화면 밖 여유 (선 끝이 안 보이게)
STEP = 8  # 격자 간격(px)
LEVELS = 22

PEAKS = [  # (x, y, 높이, 퍼짐)
    (300, 260, 1.0, 260),
    (760, 560, 1.25, 340),
    (1180, 240, 0.9, 230),
    (1260, 820, 0.85, 260),
    (220, 860, 0.7, 220),
    (720, 60, -0.5, 260),
    (1000, 460, -0.45, 180),
]


def height(x, y):
    v = 0.0
    for px, py, a, s in PEAKS:
        v += a * math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * s * s))
    v += 0.06 * math.sin(x / 97.0) * math.cos(y / 83.0) + 0.04 * math.sin((x + y) / 151.0)
    return v


xs = list(range(-PAD, W + PAD + 1, STEP))
ys = list(range(-PAD, H + PAD + 1, STEP))
F = [[height(x, y) for x in xs] for y in ys]
lo = min(min(r) for r in F)
hi = max(max(r) for r in F)


def interp(p1, p2, v1, v2, lv):
    t = 0.5 if v1 == v2 else (lv - v1) / (v2 - v1)
    return (p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t)


def segments(lv):
    segs = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            c = [(xs[i], ys[j]), (xs[i + 1], ys[j]), (xs[i + 1], ys[j + 1]), (xs[i], ys[j + 1])]
            v = [F[j][i], F[j][i + 1], F[j + 1][i + 1], F[j + 1][i]]
            idx = sum(1 << k for k in range(4) if v[k] > lv)
            if idx in (0, 15):
                continue
            # 모서리(변) 번호: 0 위, 1 오른쪽, 2 아래, 3 왼쪽
            e = lambda k: interp(c[k], c[(k + 1) % 4], v[k], v[(k + 1) % 4], lv)
            table = {
                1: [(3, 0)], 2: [(0, 1)], 3: [(3, 1)], 4: [(1, 2)], 6: [(0, 2)], 7: [(3, 2)],
                8: [(2, 3)], 9: [(0, 2)], 11: [(1, 2)], 12: [(1, 3)], 13: [(0, 1)], 14: [(3, 0)],
            }
            if idx in (5, 10):  # 안장점: 가운데 값으로 나눈다
                center = sum(v) / 4 > lv
                pairs = ([(3, 0), (1, 2)] if not center else [(0, 1), (2, 3)]) if idx == 5 else ([(0, 1), (2, 3)] if not center else [(3, 0), (1, 2)])
            else:
                pairs = table[idx]
            for a, b in pairs:
                segs.append((e(a), e(b)))
    return segs


def key(p):
    return (round(p[0], 3), round(p[1], 3))


def chain(segs):
    """끝점이 같은 조각끼리 이어 붙여 한 줄(닫힌 고리 또는 가장자리까지 가는 선)로"""
    adj = {}
    for n, (a, b) in enumerate(segs):
        adj.setdefault(key(a), []).append(n)
        adj.setdefault(key(b), []).append(n)
    used = [False] * len(segs)
    lines = []
    for n in range(len(segs)):
        if used[n]:
            continue
        used[n] = True
        line = [segs[n][0], segs[n][1]]
        for end in (1, 0):  # 뒤로 늘리고, 앞으로 늘린다
            while True:
                tip = line[-1] if end else line[0]
                nxt = next((m for m in adj.get(key(tip), []) if not used[m]), None)
                if nxt is None:
                    break
                used[nxt] = True
                a, b = segs[nxt]
                p = b if key(a) == key(tip) else a
                if end:
                    line.append(p)
                else:
                    line.insert(0, p)
        lines.append(line)
    return lines


def chaikin(pts, closed, n=2):
    for _ in range(n):
        out = [] if closed else [pts[0]]
        rng = range(len(pts)) if closed else range(len(pts) - 1)
        for i in rng:
            p, q = pts[i], pts[(i + 1) % len(pts)]
            out += [(0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]), (0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1])]
        if not closed:
            out.append(pts[-1])
        pts = out
    return pts


def thin(pts, d=3.0):
    """너무 가까운 점은 건너뛰어 파일 크기를 줄인다"""
    out = [pts[0]]
    for p in pts[1:]:
        if math.hypot(p[0] - out[-1][0], p[1] - out[-1][1]) >= d:
            out.append(p)
    return out


paths = []
for k in range(1, LEVELS + 1):
    lv = lo + (hi - lo) * k / (LEVELS + 1)
    for line in chain(segments(lv)):
        if len(line) < 4:
            continue
        closed = key(line[0]) == key(line[-1])
        pts = thin(chaikin(line[:-1] if closed else line, closed))
        if len(pts) < 3:
            continue
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + ("Z" if closed else "")
        paths.append(d)

print(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" '
    f'fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"><path d="{" ".join(paths)}"/></svg>'
)
