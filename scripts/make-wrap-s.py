"""S 사이즈 포장지: 색상 시트 이미지 → 앞면(front)·뒷면(back) WebP

사용: python3 scripts/make-wrap-s.py <s|xs> <wrapping1 시트(5색)> <wrapping2 시트(7색)> <출력폴더>
  wrapping1 시트: 흰색 검정 파랑 노랑 분홍
  wrapping2 시트: 연보라 보라 하늘색 빨강 와인 연두 초록
  s  = S 사이즈 (2~6송이), xs = 1송이 전용

자르는 기준 (모든 색이 같은 그림이라 한 번 정한 선을 그대로 씀)
  - 뒷면: 그림 전체 (꽃 뒤에 깔림)
  - 앞면: 양옆 접힌 날개 + 묶음 아래(매듭·꼬리)
          = 왼쪽 위 모서리 → 교차점, 오른쪽 위 모서리 → 교차점 대각선의 바깥쪽
  대각선은 그림의 실제 선(어두운 픽셀)에 맞춰 보정
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SHEETS = [
    ('wrapping1', ['white', 'black', 'blue', 'yellow', 'pink']),
    ('wrapping2', ['lilac', 'purple', 'skyblue', 'red', 'burgundy', 'lightgreen', 'green']),
]
# 크기별 설정: 그림 bbox 왼쪽 위 기준 자르는 좌표(흰색 그림에서 측정), 글자 영역 높이, 확대 비율
PRESETS = {
    's': {'TL': (2, 69), 'CROSS': (108, 231), 'TR': (213, 64), 'text': 105, 'scale': 1.8},
    'xs': {'TL': (1, 66), 'CROSS': (75, 188), 'TR': (148, 58), 'text': 260, 'scale': 1.8},
}
PAD = 10
TL = CROSS = TR = None
SCALE = 1.8
TEXT = 105


def figures(im, n):
    mx, mn = im.max(2), im.min(2)
    near = (mn > 232) & (mx - mn < 14)                     # 종이 배경
    lab, _ = ndi.label(near)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fg = ~np.isin(lab, list(edge))
    fg[:TEXT] = False                                        # 위쪽 글자 제외
    fg = ndi.binary_opening(fg, iterations=1)
    lab2, k = ndi.label(fg)
    sizes = ndi.sum(fg, lab2, range(1, k + 1))
    big = np.argsort(sizes)[::-1][:n] + 1
    out = []
    for lb in sorted(big, key=lambda v: np.where(lab2 == v)[1].mean()):
        m = ndi.binary_fill_holes(lab2 == lb)
        ys, xs = np.where(m)
        out.append((xs.min(), ys.min(), xs.max(), ys.max(), m))
    return out


def snap_line(lum, p0, p1, search=5):
    """p0→p1 직선 근처에서 각 행의 가장 어두운 x를 찾아 2차 곡선으로 맞춤"""
    ys, xs = [], []
    for y in range(p0[1] + 4, p1[1] - 4):
        t = (y - p0[1]) / (p1[1] - p0[1])
        x0 = int(round(p0[0] + t * (p1[0] - p0[0])))
        lo, hi = max(0, x0 - search), min(lum.shape[1], x0 + search + 1)
        xs.append(lo + int(np.argmin(lum[y, lo:hi])))
        ys.append(y)
    c = np.polyfit(ys, xs, 2)
    return lambda y: np.polyval(c, y)


def cut(im, box):
    x0, y0, x1, y1, m = box
    crop = im[y0:y1 + 1, x0:x1 + 1].astype(float)
    mask = m[y0:y1 + 1, x0:x1 + 1]
    lum = crop @ [0.3, 0.59, 0.11]
    H, W = mask.shape
    left = snap_line(lum, TL, CROSS)
    right = snap_line(lum, TR, CROSS)
    yy, xx = np.mgrid[0:H, 0:W]
    LINE = 1.5                                              # 선은 앞면에 포함
    front_l = (yy >= TL[1]) & (yy <= CROSS[1]) & (xx < left(yy) + LINE)
    front_r = (yy >= TR[1]) & (yy <= CROSS[1]) & (xx > right(yy) - LINE)
    front = mask & (front_l | front_r | (yy > CROSS[1]))
    return crop, mask, front


def to_rgba(crop, mask):
    a = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
    rgb = Image.fromarray(crop.astype(np.uint8))
    img = rgb.copy()
    img.putalpha(a)
    w, h = img.size
    img = img.resize((round(w * SCALE), round(h * SCALE)), Image.LANCZOS)
    canvas = Image.new('RGBA', (img.width + PAD * 2, img.height + PAD * 2), (0, 0, 0, 0))
    canvas.paste(img, (PAD, PAD))
    return canvas


def main(size, paths, out):
    global TL, CROSS, TR, SCALE, TEXT
    pr = PRESETS[size]
    TL, CROSS, TR, SCALE, TEXT = pr['TL'], pr['CROSS'], pr['TR'], pr['scale'], pr['text']
    os.makedirs(out, exist_ok=True)
    for path, (wid, colors) in zip(paths, SHEETS):
        im = np.array(Image.open(path).convert('RGB')).astype(int)
        for box, color in zip(figures(im, len(colors)), colors):
            crop, mask, front = cut(im, box)
            for part, mk in (('back', mask), ('front', front)):
                f = os.path.join(out, f'{wid}_{size}_{color}_{part}.webp')
                to_rgba(crop, mk).save(f, 'WEBP', quality=90, method=4)
            print(wid, color, 'ok')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:4], sys.argv[4])
