"""public/images 의 파일 목록 + 아래 표(엑셀 기준)로 src/data/flowers.js 생성.
실행: python3 scripts/build-data.py
"""
import os, re, json
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'public', 'images')

THEMES = ['사랑', '감사', '축하', '응원', '위로', '애도']

# 색 id → 표시 이름, 필터 그룹
COLORS = {
    'red': ('빨강', 'red'), 'pink': ('분홍', 'pink'), 'magenta': ('진분홍', 'pink'),
    'orange': ('주황', 'orange'), 'peach': ('피치', 'orange'),
    'yellow': ('노랑', 'yellow'), 'white': ('흰색', 'white'), 'ivory': ('아이보리', 'white'),
    'purple': ('보라', 'purple'), 'blue': ('파랑', 'blue'), 'skyblue': ('하늘색', 'blue'),
    'green': ('연두', 'green'),
}

# 꽃: id, 이름, 공통(꽃말, 테마, 비고), 색별 덮어쓰기 {color: (꽃말, 테마, 표시이름|None)}
# 테마 문자열은 THEMES 의 앞글자 조합이 아니라 이름 그대로 나열
F = [
 ('rose', '장미', None, None, None, {
    'red': ('열렬한 사랑, 아름다움', '사랑 축하'),
    'pink': ('사랑의 맹세', '사랑'),
    'white': ('새로운 시작, 순결, 존경', '사랑 응원 위로'),
    'purple': ('영원한 사랑, 불완전한 사랑', '사랑'),
    'yellow': ('완벽한 성취, 우정', '축하 응원'),
    'blue': ('기적, 이루어질 수 있는 희망, 포기하지 않는 사랑', '사랑 위로')}),
 ('lisianthus', '리시안셔스', '변치 않는 사랑, 감사와 존경, 우아함과 기품', '사랑 감사 위로 애도', None, {}),
 ('tulip', '튤립', '사랑의 고백, 매혹, 영원한 애정', '사랑', None, {
    'white': ('새로운 시작, 추억, 실연', '사랑 축하 위로'),
    'pink': ('새로운 시작, 애정', '사랑 축하'),
    'red': ('사랑의 고백, 영원한 사랑', '사랑 축하'),
    'orange': ('수줍음, 부끄러움', '사랑 축하'),
    'purple': ('영원한 사랑', '사랑 축하')}),
 ('ranunculus', '라넌큘러스', '매력, 사랑의 언약', '사랑 축하', None, {
    'white': ('순수한 매력', '사랑 축하'),
    'pink': ('사랑스러운 매력', '사랑 축하'),
    'red': ('깊은 매혹', '사랑 축하'),
    'orange': ('밝은 에너지, 비밀', '사랑 축하')}),
 ('peony', '작약', '수줍음', '사랑 축하', '결혼 축하에 사용', {'ivory': (None, None, '크림')}),
 ('calla', '카라', '천년의 사랑, 순수한 사랑', '사랑',
    "웨딩 부케로 사용\n5송이 카라는 '아무리 생각해도 당신만한 사람 없습니다'", {}),
 ('lily', '백합', '순수한 사랑, 변함없는 사랑', '사랑 축하 위로 애도',
    "결혼 축하에 사용, 장례식에 사용\n꽃말 : '당신과 함께 있으니 꿈만 같아요'",
    {'ivory': ('순결, 순수한 사랑', None)}),
 ('stock', '스토크', '영원한 아름다움, 변함없는 사랑', '사랑', None, {}),
 ('sunflower', '해바라기', '기다림, 동경', '사랑 감사 축하 응원', None, {}),
 ('carnation', '카네이션', '변치 않는 모정, 숭고한 감사', '감사', None, {
    'red': ('건강을 비는 사랑', '감사'),
    'pink': ('열렬한 사랑', '사랑'),
    'white': ('추모', '위로 애도')}),
 ('babysbreath', '안개꽃', '맑은 마음, 깨끗한 마음, 기억해주세요', '사랑 축하', None, {
    'pink': ('사랑의 맹세', '사랑 축하'),
    'white': ('순수한 마음', '사랑 축하')}),
 ('cotton', '목화', '어머니의 사랑, 사랑합니다', '사랑 감사 축하', None, {}),
 ('forgetmenot', '물망초', '나를 잊지 말아요, 진실한 사랑', '사랑', None, {'blue': (None, None, '하늘색')}),
 ('freesia', '프리지아', '순결, 순진한마음, 새로운 시작', '사랑 축하 응원', None, {}),
 ('gerbera', '거베라', '신비로움', '사랑 축하', None, {}),
 ('daisy', '데이지', '순결, 평화, 명랑, 숨겨진 사랑', '사랑 축하 응원', None, {}),
 ('hydrangea', '수국', '진심, 변덕', '사랑 감사 축하', None, {'blue': ('깊은 이해와 감사', None)}),
 ('delphinium', '델피니움', '청명, 자유', '사랑', "당신을 행복하게 해줄게요'", {}),
 ('chrysanthemum', '국화', '진심, 애도', '위로 애도', None, {}),
 ('lilyofthevalley', '은방울꽃', None, None, None, {
    'white': ('희망, 섬세함, 순애, 다시찾은 행복', '사랑'),
    'purple': ('성취, 성공', '사랑 축하 응원')}),
 ('sweetpea', '스위트피', '나를 기억해주세요.', '사랑', None, {}),
 ('iris', '아이리스', '좋은 소식', '사랑 축하 응원', None, {}),
 ('alstroemeria', '알스트로메리아', '새로운 만남', '사랑 응원', None, {}),
 ('campanula', '캄파눌라', '감사, 따듯한 사랑, 상냥한 사람', '사랑', None, {}),
 ('statice', '스타티스', '변치않는 사랑, 영원한 사랑', '사랑', None, {}),
 # 엑셀에 없음 → 꽃말·테마 확인 필요
 ('mistyblue', '미스티블루', '', '', None, {}),
 ('spirea', '조팝나무', '', '', None, {}),
]

LEAVES = [  # id, 이름, 파일 접두어
 # eucalyptus1~5 이름: 사용자 전달 자료 기준. 4·5번은 자료에 후보가 둘 이상이라 첫 번째 이름 사용 (확인 필요)
 ('eucalyptus1', '유칼립투스 폴리안', 'eucalyptus1'), ('eucalyptus2', '유칼립투스 시네레아', 'eucalyptus2'),
 ('eucalyptus3', '유칼립투스 파르비폴리아', 'eucalyptus3'), ('eucalyptus4', '올리브', 'eucalyptus4'),
 ('eucalyptus5', '이스라엘 루스커스', 'eucalyptus5'),
 ('ruscus', '루스커스', 'ruscus'), ('waxflower', '왁스플라워 잎', 'waxflower'),
 ('lemonleaf', '레몬잎', 'lemonleaf'), ('asparagus', '아스파라거스', 'asparagus'),
 ('pittosporum', '피토스포룸', 'pittosporum'),
 # 이름 확인 필요
 ('leaf1', '잎 1', 'leaf1'), ('leaf2', '잎 2', 'leaf2'), ('leaf3', '잎 3', 'leaf3'), ('leaf4', '잎 4', 'leaf4'),
]

def alpha(rel):
    return np.array(Image.open(os.path.join(IMG, rel)).convert('RGBA'))[..., 3] > 40

def stem(rel):
    """꽃·잎 이미지: 크기, 줄기 끝 x(bx), 줄기 끝 y(by), 꽃머리 중심 y(hy)"""
    m = alpha(rel); H, W = m.shape
    ys = np.where(m.any(1))[0]; by = int(ys[-1])
    xs = np.where(m[max(by - 6, 0):by + 1].any(0))[0]
    bx = int((xs[0] + xs[-1]) / 2)
    top = int(ys[0]); lim = top + int((by - top) * 0.45)
    widths = [(np.where(m[y])[0][-1] - np.where(m[y])[0][0]) if m[y].any() else 0 for y in range(top, lim)]
    hy = top + int(np.argmax(widths))
    return {'src': rel, 'w': W, 'h': H, 'bx': bx, 'by': by, 'hy': hy}

def neck(rel, lo, hi):
    """가장 좁은 가로줄 = 묶는 지점 (x, y)"""
    m = alpha(rel); H, W = m.shape; best = None
    for y in range(int(H * lo), int(H * hi)):
        xs = np.where(m[y])[0]
        if len(xs) < 5: continue
        w = xs[-1] - xs[0]
        if best is None or w < best[0]: best = (w, y, (xs[0] + xs[-1]) / 2)
    return round(best[2]), best[1]

def bbox(rel):
    m = alpha(rel); ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
    return [int(xs[0]), int(ys[0]), int(xs[-1]), int(ys[-1])]

def themes(s):
    out = s.split() if s else []
    assert all(t in THEMES for t in out), s
    return out

files = sorted(os.listdir(os.path.join(IMG, 'flower')))
flowers, used = [], set()
for fid, name, meaning, th, note, over in F:
    by_color = {}
    for f in files:
        m = re.match(rf'^{fid}_([a-z]+)_(front|side|bud)(?:_\d)?\.webp$', f)
        if not m: continue
        used.add(f)
        by_color.setdefault(m.group(1), []).append('flower/' + f)
    colors = []
    for cid, imgs in by_color.items():
        o = over.get(cid, (None, None, None))
        o = tuple(o) + (None,) * (3 - len(o))
        cm = o[0] or meaning
        ct = themes(o[1]) if o[1] else themes(th)
        assert cm is not None and cm != None, (fid, cid)
        colors.append({'id': cid, 'label': o[2] or COLORS[cid][0], 'group': COLORS[cid][1],
                       'meaning': cm, 'themes': ct, 'images': [stem(i) for i in imgs]})
    assert colors, fid
    flowers.append({'id': fid, 'name': name, 'note': note, 'colors': colors})

missing = [f for f in files if f not in used]
assert not missing, missing

lfiles = sorted(os.listdir(os.path.join(IMG, 'leaf')))
leaves, lused = [], set()
for lid, name, prefix in LEAVES:
    imgs = ['leaf/' + f for f in lfiles if re.match(rf'^{prefix}_(front|side)(?:_\d)?\.webp$', f)]
    assert imgs, lid
    lused.update(i[5:] for i in imgs)
    leaves.append({'id': lid, 'name': name, 'images': [stem(i) for i in imgs]})
assert set(lfiles) == lused, set(lfiles) - lused

MAT_COLORS = {
    'black': '검정', 'blue': '파랑', 'pink': '분홍', 'white': '흰색', 'yellow': '노랑',
    'burgundy': '버건디', 'green': '초록', 'lightgreen': '연두', 'lilac': '라일락',
    'purple': '보라', 'red': '빨강', 'skyblue': '하늘색', 'navy': '남색', 'beige': '베이지',
}
WRAP_NAMES = {'wrapping1': '기본', 'wrapping2': '포장지 2'}     # 포장지 2 이름 확인 필요
RIBBON_NAMES = {'ribbon1': '얇은 리본', 'ribbon2': '새틴 리본'}
LINER_NAMES = {'single': '속지 S', 'medium2': '속지 M', 'full1': '속지 L'}  # 모양은 크기별 자동 (S·M·L)

wrappings = {}
for f in sorted(os.listdir(os.path.join(IMG, 'wrapping'))):
    m = re.match(r'^(wrapping\d)_(xs|[sml])_([a-z]+)_front\.webp$', f)
    if not m: continue
    t, size, color = m.groups()
    front = 'wrapping/' + f; back = front.replace('_front', '_back')
    w, h = Image.open(os.path.join(IMG, front)).size
    nx, ny = neck(front, 0.5, 0.92)
    wrappings.setdefault(t, {'id': t, 'name': WRAP_NAMES[t], 'colors': {}})
    wrappings[t]['colors'].setdefault(color, {'id': color, 'label': MAT_COLORS[color], 'sizes': {}})
    wrappings[t]['colors'][color]['sizes'][size] = {
        'front': front, 'back': back, 'w': w, 'h': h, 'nx': nx, 'ny': ny, 'box': bbox(back), 'ftop': bbox(front)[1]}
wrappings = [dict(v, colors=list(v['colors'].values())) for v in wrappings.values()]

liners = {}
for f in sorted(os.listdir(os.path.join(IMG, 'liner'))):
    m = re.match(r'^liner_([a-z]+\d?)_([a-z]+)\.webp$', f)
    kind, color = m.groups(); rel = 'liner/' + f
    w, h = Image.open(os.path.join(IMG, rel)).size
    if kind == 'single':
        b = bbox(rel); nx, ny = round((b[0] + b[2]) / 2), b[3]
    else:
        nx, ny = neck(rel, 0.55, 0.97)
    liners.setdefault(kind, {'id': kind, 'name': LINER_NAMES[kind], 'colors': []})
    liners[kind]['colors'].append({'id': color, 'label': MAT_COLORS[color], 'src': rel,
                                   'w': w, 'h': h, 'nx': nx, 'ny': ny, 'box': bbox(rel)})
liners = list(liners.values())

ribbons = {}
for f in sorted(os.listdir(os.path.join(IMG, 'ribbon'))):
    m = re.match(r'^(ribbon\d)_([a-z]+)\.webp$', f)
    t, color = m.groups(); rel = 'ribbon/' + f
    a_ = alpha(rel); H, W = a_.shape
    # 매듭: 가로로 가장 넓은 줄(나비 날개) 부근의 가운데
    widths = [(np.where(a_[y])[0][-1] - np.where(a_[y])[0][0]) if a_[y].any() else 0 for y in range(H // 2)]
    ky = int(np.argmax(widths))
    ribbons.setdefault(t, {'id': t, 'name': RIBBON_NAMES[t], 'colors': []})
    ribbons[t]['colors'].append({'id': color, 'label': MAT_COLORS[color], 'src': rel,
                                 'w': W, 'h': H, 'kx': W // 2, 'ky': ky})
ribbons = list(ribbons.values())

js = ('// 자동 생성 파일: scripts/build-data.py 를 수정한 뒤 다시 실행하세요.\n'
      f'export const THEMES = {json.dumps(THEMES, ensure_ascii=False)};\n\n'
      f'export const FLOWERS = {json.dumps(flowers, ensure_ascii=False, indent=2)};\n\n'
      f'export const LEAVES = {json.dumps(leaves, ensure_ascii=False, indent=2)};\n\n'
      f'export const WRAPPINGS = {json.dumps(wrappings, ensure_ascii=False, indent=2)};\n\n'
      f'export const LINERS = {json.dumps(liners, ensure_ascii=False, indent=2)};\n\n'
      f'export const RIBBONS = {json.dumps(ribbons, ensure_ascii=False, indent=2)};\n')
open(os.path.join(ROOT, 'src', 'data', 'flowers.js'), 'w').write(js)
print(len(wrappings), 'wrappings,', len(liners), 'liners,', len(ribbons), 'ribbons')
print(len(flowers), 'flowers,', sum(len(f['colors']) for f in flowers), 'colors,', len(leaves), 'leaves')
for f in flowers:
    print(f"{f['name']}: " + ', '.join(f"{c['label']}({c['meaning'] or '확인 필요'}|{'/'.join(c['themes']) or '-'})" for c in f['colors']))
