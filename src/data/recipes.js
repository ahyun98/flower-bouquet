// 추천 꽃다발 (테마별 1개)
// TODO(확인 필요): '감사'는 디자인 시안 그대로, 나머지는 엑셀 테마 태그로 고른 초안
export const RECIPES = {
  사랑: {
    title: '장미와 안개꽃의 사랑',
    flowers: { 'rose:red': 3, 'rose:pink': 2, 'babysbreath:white': 2 },
    leaves: { ruscus: 2 },
    wrapping: { type: 'wrapping1', color: 'pink' },
    ribbon: { type: 'ribbon2', color: 'red' },
  },
  감사: {
    title: '카네이션과 리시안셔스의 고마움',
    flowers: { 'carnation:red': 3, 'lisianthus:white': 2, 'campanula:purple': 2 },
    leaves: { eucalyptus1: 2 },
    wrapping: { type: 'wrapping1', color: 'white' },
    ribbon: { type: 'ribbon2', color: 'red' },
  },
  축하: {
    title: '해바라기와 거베라의 축하',
    flowers: { 'sunflower:yellow': 3, 'gerbera:orange': 2, 'freesia:yellow': 2 },
    leaves: { eucalyptus1: 2 },
    wrapping: { type: 'wrapping2', color: 'green' },
    ribbon: { type: 'ribbon1', color: 'yellow' },
  },
  응원: {
    title: '노란 장미와 데이지의 응원',
    flowers: { 'rose:yellow': 3, 'daisy:white': 2, 'alstroemeria:orange': 2 },
    leaves: { ruscus: 2 },
    wrapping: { type: 'wrapping1', color: 'yellow' },
    ribbon: { type: 'ribbon2', color: 'white' },
  },
  위로: {
    title: '흰 장미와 리시안셔스의 위로',
    flowers: { 'rose:white': 2, 'lisianthus:white': 2, 'tulip:white': 2 },
    leaves: { eucalyptus3: 2 },
    wrapping: { type: 'wrapping1', color: 'white' },
    ribbon: { type: 'ribbon1', color: 'beige' },
  },
  애도: {
    title: '국화와 백합의 애도',
    flowers: { 'chrysanthemum:white': 3, 'lily:white': 2, 'carnation:white': 2 },
    leaves: { ruscus: 2 },
    wrapping: { type: 'wrapping1', color: 'white' },
    ribbon: { type: 'ribbon1', color: 'white' },
  },
};
