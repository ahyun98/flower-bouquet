// 메시지 카드 옵션
// TODO(확인 필요): 색상·표지·글씨체 목록은 디자인 시안 전 임시값
export const CARD_COLORS = [
  { id: 'ivory', label: '아이보리', bg: '#FBF7EC', ink: '#3C291D' },
  { id: 'cream', label: '크림', bg: '#F3F0E9', ink: '#3C291D' },
  { id: 'pink', label: '연분홍', bg: '#F6E3DE', ink: '#5A3A30' },
  { id: 'green', label: '연두', bg: '#E5EBD6', ink: '#20331D' },
  { id: 'sky', label: '하늘', bg: '#DEE8EE', ink: '#2A3B48' },
  { id: 'lilac', label: '라일락', bg: '#E8E2EF', ink: '#3E3350' },
];

export const COVERS = [
  { id: 'plain', label: '민무늬' },
  { id: 'sprig', label: '꽃가지' },
  { id: 'frame', label: '테두리' },
  { id: 'dots', label: '물방울' },
];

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

export const colorById = Object.fromEntries(CARD_COLORS.map((c) => [c.id, c]));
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
