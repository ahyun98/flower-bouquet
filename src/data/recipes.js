// 추천 꽃다발 (테마별 1개 이상)
// seed: 배치 고정값. ?dev 로 열면 미리보기 왼쪽 위에 현재 배치 번호가 보임 → 예쁜 번호를 여기에 넣기
// TODO(확인 필요): 아래 주석에 표시한 항목은 시안에 없어서 임시로 정한 값
export const RECIPES = {
  사랑: [
    {
      title: '정열적인 사랑',
      flowers: { 'rose:red': 15 },
      leaves: { ruscus: 2 },                         // 확인 필요: 루스커스 vs 이스라엘 루스커스
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: { color: 'white' },
      ribbon: { type: 'ribbon2', color: 'red' },     // 확인 필요: 리본 종류(새틴 가정)
      seed: 798147154,
    },
  ],
  감사: [
    {
      title: '부모님께 감사 1',
      flowers: { 'carnation:pink': 2, 'carnation:red': 4, 'lisianthus:white': 1 },
      leaves: { leaf1: 1 },
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: null,
      ribbon: { type: 'ribbon2', color: 'red' },
      seed: 774409925,
    },
    {
      title: '부모님께 감사 2',
      flowers: {
        'cotton:white': 1, 'hydrangea:blue': 1, 'campanula:purple': 1, 'campanula:white': 1,
        'spirea:white': 2, 'mistyblue:blue': 1, 'statice:white': 2, 'statice:purple': 1,
      },
      leaves: {},
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: { color: 'purple' },
      ribbon: { type: 'ribbon1', color: 'purple' },
      seed: 38665018,
    },
  ],
  축하: [
    {
      title: '결혼 축하',
      flowers: {
        'lily:ivory': 1, 'lily:white': 3, 'tulip:white': 2,
        'sweetpea:white': 1,                         // 확인 필요: 스위트피 색
        'statice:white': 2,                          // 확인 필요: 스타티스 색
      },
      leaves: { eucalyptus4: 2, asparagus: 1 },     // 확인 필요: 아스파라거스 개수
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: { color: 'white' },
      ribbon: { type: 'ribbon1', color: 'white' },   // 확인 필요: 리본 종류(얇은 리본 가정)
      seed: 450628038,
    },
  ],
  응원: [
    {
      title: '응원',                                 // 확인 필요: 제목
      flowers: { 'babysbreath:white': 3, 'rose:yellow': 6, 'rose:white': 3 },
      leaves: { eucalyptus2: 2 },
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: null,
      ribbon: { type: 'ribbon2', color: 'yellow' },
      seed: 325045251,
    },
  ],
  위로: [
    {
      title: '위로',                                 // 확인 필요: 제목
      flowers: {
        'rose:blue': 4, 'tulip:white': 3,
        'delphinium:blue': 2,                        // 확인 필요: 델피니움 색
        'mistyblue:blue': 1,
      },
      leaves: { eucalyptus5: 2 },
      wrapping: { type: 'wrapping1', color: 'white' },
      liner: { color: 'blue' },
      ribbon: { type: 'ribbon2', color: 'navy' },
      seed: 243226462,
    },
  ],
  애도: [
    {
      title: '추모',
      flowers: { 'chrysanthemum:white': 1 },
      leaves: {},
      wrapping: null,
      liner: null,
      ribbon: null,
      seed: 1,
    },
  ],
};
