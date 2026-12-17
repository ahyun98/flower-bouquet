"""끈(노끈) 이미지에서 배경 제거 + 앞면에서 보이는 부분만 잘라 S/M/L 에셋 생성
실행: python3 scripts/make-twine.py <원본 이미지 경로>
"""
import sys, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'images', 'twine')

# 원본(2000×1125) 기준: 자를 영역, 링 안쪽 입구 타원(cx, cy, rx, ry)
RINGS = {
    's': {'crop': (130, 470, 650, 840), 'ellipse': (385, 552, 215, 18)},
    'm': {'crop': (750, 440, 1250, 900), 'ellipse': (1000, 516, 202, 26)},
    'l': {'crop': (1340, 390, 1880, 960), 'ellipse': (1610, 465, 215, 30)},
}

LIGHTEN = 0.28   # 0 = 원본 색, 1 = 흰색

src = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
bg = np.median(src[:40, :40].reshape(-1, 3), axis=0)

for size, cfg in RINGS.items():
    x0, y0, x1, y1 = cfg['crop']
    rgb = src[y0:y1, x0:x1]
    # 배경과의 차이 → 투명도
    d = np.max(bg - rgb, axis=2)
    alpha = np.clip((d - 10) / 28, 0, 1)
    # 링 입구 타원의 아래쪽 호보다 위(안쪽 벽·뒤쪽 테두리)는 제거
    cx, cy, rx, ry = cfg['ellipse']
    H, W = alpha.shape
    ys, xs = np.mgrid[0:H, 0:W]
    gx, gy = xs + x0, ys + y0
    # 바깥 테두리 두께만큼 넓힌 타원으로 잘라 양 끝이 뿔처럼 남지 않게
    rxo = rx + 28
    u = (gx - cx) / rxo
    arc = cy + ry * np.sqrt(np.clip(1 - u ** 2, 0, 1))
    alpha[gy < arc] = 0
    # 조금 더 밝게: 흰색 쪽으로 섞기
    rgb = rgb + (255 - rgb) * LIGHTEN
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    im = im.crop(im.getbbox())
    im.save(os.path.join(OUT, f'twine_{size}.webp'), 'WEBP', quality=88, method=4)
    print(size, im.size)
