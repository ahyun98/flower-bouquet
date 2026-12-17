// 메시지 카드 표지 (4:3, 원본 16:9에서 꽃 그림은 그대로 두고 좌우만 줄임). 안쪽은 표지와 같은 종이 질감·색으로 만든 이미지
// kind: flower 꽃 그림 / plain 단색(문구를 고를 수 있음)
// bg: 단색 컬러칩 색, gold: 단색 표지 문구 색 (테두리 금색. 밝은 표지는 가는 글씨가 잘 보이게 조금 진하게), ink: 안쪽 메시지 글씨 색
// TODO(확인 필요): 이름·색 값은 이미지에서 뽑은 임시값
export const CARD_KINDS = [
  { id: 'flower', label: '꽃 그림' },
  { id: 'plain', label: '단색' },
];
export const CARD_DESIGNS = [
  { id: 'flower_rose', kind: 'flower', label: '빨간 장미', gold: '#B08D57', ink: '#3C291D' },
  { id: 'flower_hydrangea', kind: 'flower', label: '보라 수국', gold: '#B08D57', ink: '#3C291D' },
  { id: 'flower_blue', kind: 'flower', label: '파란 꽃다발', gold: '#B08D57', ink: '#3C291D' },
  { id: 'flower_white', kind: 'flower', label: '하얀 꽃다발', gold: '#B08D57', ink: '#3C291D' },
  { id: 'flower_yellow', kind: 'flower', label: '노란 꽃다발', gold: '#B08D57', ink: '#3C291D' },
  { id: 'flower_chrysanthemum', kind: 'flower', label: '국화', gold: '#C9B27C', ink: '#EFE6D2' },
  { id: 'plain_white', kind: 'plain', bg: '#F9F6EF', label: '화이트', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_yellow', kind: 'plain', bg: '#FBEABE', label: '옐로', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_pink', kind: 'plain', bg: '#ECCFD1', label: '핑크', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_lavender', kind: 'plain', bg: '#D4CCDB', label: '라벤더', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_mint', kind: 'plain', bg: '#E0E8D3', label: '민트', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_skyblue', kind: 'plain', bg: '#D2DFE7', label: '하늘', gold: '#A8864F', ink: '#3C291D' },
  { id: 'plain_blue', kind: 'plain', bg: '#597BA1', label: '블루', gold: '#DCD4AF', ink: '#EFE6D2' },
  { id: 'plain_purple', kind: 'plain', bg: '#40244D', label: '퍼플', gold: '#C9AD8C', ink: '#EFE6D2' },
  { id: 'plain_burgundy', kind: 'plain', bg: '#752B38', label: '버건디', gold: '#E6C487', ink: '#EFE6D2' },
  { id: 'plain_green', kind: 'plain', bg: '#2C4035', label: '그린', gold: '#C2B585', ink: '#EFE6D2' },
  { id: 'plain_black', kind: 'plain', bg: '#1A1917', label: '블랙', gold: '#C4A66F', ink: '#EFE6D2' },
].map((d) => ({ ...d, cover: `card/cover_${d.id}.webp`, inside: `card/inside_${d.id}.webp` }));
export const designById = Object.fromEntries(CARD_DESIGNS.map((d) => [d.id, d]));
export const designOf = (m) => designById[m?.design] || CARD_DESIGNS[0];

// 단색 표지 문구 (영문: Dancing Script · 직접 입력한 한글: 오춘기체 --font-title)
export const PHRASES = [
  { id: 'none', label: '문구 없음', text: '' },
  { id: 'congrats', label: 'Congratulations', text: 'Congratulations' },
  { id: 'birthday', label: 'Happy Birthday', text: 'Happy Birthday' },
  { id: 'love', label: 'I Love You', text: 'I Love You' },
  { id: 'thanks', label: 'Thank You', text: 'Thank You' },
  { id: 'fighting', label: 'Fighting', text: 'Fighting' },
  { id: 'custom', label: '직접 입력', text: '' },   // 내용은 message.phraseText
];
export const PHRASE_MAX = 16;
export const hasHangul = (s) => /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(s || '');
export const phraseById = Object.fromEntries(PHRASES.map((p) => [p.id, p]));
// 꽃 그림 표지에는 문구 없음
export const phraseOf = (m) => {
  if (designOf(m).kind !== 'plain') return '';
  if (m?.phrase === 'custom') return (m.phraseText || '').trim();
  return phraseById[m?.phrase]?.text || '';
};

// 카드 글씨체 (사용자 지정 목록). scale: 같은 크기로 보이도록 보정
// TODO(확인 필요): scale 값은 실제 폰트로 비교 전 추정치
export const FONTS = [
  { id: 'incheon', label: '인천교육자람체', family: "'IncheonEducation', var(--font-body)", scale: 1 },
  { id: 'heejoy', label: '히조이', family: "'Heejoy', var(--font-body)", scale: 1 },
  { id: 'ongleip', label: '온글잎 의연체', family: "'OngleipEoyeonce', var(--font-body)", scale: 1.2 },
  { id: 'nanumbrush', label: '나눔손글씨 붓', family: "'Nanum Brush Script', var(--font-body)", scale: 1.25 },
  { id: 'shiningstar', label: '빛나는별', family: "'Cafe24ShiningStar', var(--font-body)", scale: 1.25 },
  { id: 'gangwon', label: '강원교육새음체', family: "'GangwonEducationSaeum', var(--font-body)", scale: 1.15 },
];

export const DELIVERY = [
  { id: 'attach', label: '꽃다발에 꽂기', desc: '꽃다발과 카드가 함께 보여요' },
  { id: 'separate', label: '따로 전달', desc: '꽃다발을 본 뒤 봉투를 열어 읽어요' },
];

export const MESSAGE_MAX = 200;
// 글이 짧으면 반장 카드(앞 표지·뒤 메시지, 뒤집기), 길면 접는 카드(아래→위 펼침)
export const HALF_MAX = 60;          // 글자 수
const HALF_MAX_LINES = 4;            // 줄바꿈이 많으면 짧아도 접는 카드
export const isHalfCard = (m) => {
  const t = (m?.text || '').trim();
  return t.length <= HALF_MAX && t.split('\n').length <= HALF_MAX_LINES;
};

export const fontById = Object.fromEntries(FONTS.map((f) => [f.id, f]));
export const fontOf = (m) => fontById[m?.font] || FONTS[0];

// 나눔손글씨 붓·표지 문구 필기체(Google Fonts)는 카드가 보이는 페이지에서만 한 번 불러옴 (나머지는 card-fonts.css)
let fontsLoaded = false;
export function ensureCardFonts() {
  if (fontsLoaded || typeof document === 'undefined') return;
  fontsLoaded = true;
  for (const href of [
    'https://fonts.googleapis.com/earlyaccess/nanumbrushscript.css',
    'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500&display=swap',   // 표지 문구
  ]) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}
