"""public/images 의 파일 목록 + 아래 표(엑셀 기준)로 src/data/flowers.js 생성.
실행: python3 scripts/build-data.py
"""
import os, re, json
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
 ('eucalyptus1', '유칼립투스 1', 'eucalyptus1'), ('eucalyptus2', '유칼립투스 2', 'eucalyptus2'),
 ('eucalyptus3', '유칼립투스 3', 'eucalyptus3'), ('eucalyptus4', '유칼립투스 4', 'eucalyptus4'),
 ('eucalyptus5', '유칼립투스 5', 'eucalyptus5'),
 ('ruscus', '루스커스', 'ruscus'), ('waxflower', '왁스플라워 잎', 'waxflower'),
 ('lemonleaf', '레몬잎', 'lemonleaf'), ('asparagus', '아스파라거스', 'asparagus'),
 ('pittosporum', '피토스포룸', 'pittosporum'),
 # 이름 확인 필요
 ('leaf1', '잎 1', 'leaf1'), ('leaf2', '잎 2', 'leaf2'), ('leaf3', '잎 3', 'leaf3'), ('leaf4', '잎 4', 'leaf4'),
]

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
                       'meaning': cm, 'themes': ct, 'images': imgs})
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
    leaves.append({'id': lid, 'name': name, 'images': imgs})
assert set(lfiles) == lused, set(lfiles) - lused

js = ('// 자동 생성 파일: scripts/build-data.py 를 수정한 뒤 다시 실행하세요.\n'
      f'export const THEMES = {json.dumps(THEMES, ensure_ascii=False)};\n\n'
      f'export const FLOWERS = {json.dumps(flowers, ensure_ascii=False, indent=2)};\n\n'
      f'export const LEAVES = {json.dumps(leaves, ensure_ascii=False, indent=2)};\n')
open(os.path.join(ROOT, 'src', 'data', 'flowers.js'), 'w').write(js)
print(len(flowers), 'flowers,', sum(len(f['colors']) for f in flowers), 'colors,', len(leaves), 'leaves')
for f in flowers:
    print(f"{f['name']}: " + ', '.join(f"{c['label']}({c['meaning'] or '확인 필요'}|{'/'.join(c['themes']) or '-'})" for c in f['colors']))
