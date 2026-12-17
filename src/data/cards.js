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

// scale: 글씨체마다 같은 크기로 보이도록 보정
export const FONTS = [
  { id: 'body', label: '프리젠테이션', family: "var(--font-body)", scale: 1 },
  { id: 'ochungi', label: '오청이 손글씨', family: "var(--font-title)", scale: 1.05 },
  { id: 'nanumpen', label: '나눔손글씨 펜', family: "'Nanum Pen Script', cursive", scale: 1.3 },
  { id: 'gowunbatang', label: '고운바탕', family: "'Gowun Batang', serif", scale: 0.95 },
  { id: 'gaegu', label: '개구', family: "'Gaegu', cursive", scale: 1.15 },
];

export const DELIVERY = [
  { id: 'attach', label: '꽃다발에 꽂기', desc: '꽃다발과 카드가 함께 보여요' },
  { id: 'separate', label: '따로 전달', desc: '꽃다발을 본 뒤 봉투를 열어 읽어요' },
];

export const MESSAGE_MAX = 200;

export const fontById = Object.fromEntries(FONTS.map((f) => [f.id, f]));

// 손글씨 글꼴(Google Fonts)은 카드가 보이는 페이지에서만 한 번 불러옴
let fontsLoaded = false;
export function ensureCardFonts() {
  if (fontsLoaded || typeof document === 'undefined') return;
  fontsLoaded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&family=Gowun+Batang&family=Gaegu&display=swap';
  document.head.appendChild(link);
}
