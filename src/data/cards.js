// 메시지 카드
// 접는 카드: 아래에서 위로 펼침 (표지 = 윗장 앞면, 안쪽 = 윗장 뒷면 + 아랫장)
// TODO(확인 필요): 시안 이미지(2000×1500)에서 잘라 2배 키운 것 → 고해상도 원본으로 교체
export const CARD_DESIGNS = [
  { id: 'thankyou', label: 'Thank you', cover: 'card/fold_thankyou_cover.webp', inside: 'card/fold_burgundy_inside.webp', ink: '#DCA67E' },
  { id: 'iloveyou', label: 'I Love You', cover: 'card/fold_iloveyou_cover.webp', inside: 'card/fold_burgundy_inside.webp', ink: '#DCA67E' },
  { id: 'birthday', label: 'Happy Birthday', cover: 'card/fold_birthday_cover.webp', inside: 'card/fold_burgundy_inside.webp', ink: '#DCA67E' },
];
export const designById = Object.fromEntries(CARD_DESIGNS.map((d) => [d.id, d]));
export const designOf = (m) => designById[m?.design] || CARD_DESIGNS[0];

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

// 나눔손글씨 붓(Google Fonts)은 카드가 보이는 페이지에서만 한 번 불러옴 (나머지는 card-fonts.css)
let fontsLoaded = false;
export function ensureCardFonts() {
  if (fontsLoaded || typeof document === 'undefined') return;
  fontsLoaded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/earlyaccess/nanumbrushscript.css';
  document.head.appendChild(link);
}
