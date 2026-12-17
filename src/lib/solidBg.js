// 단색 배경을 1px PNG 이미지로 만들어 씀
// 삼성 인터넷 강제 다크모드는 배경색은 뒤집지만 배경 이미지는 그대로 둠 (미리보기 배경과 같은 방식)
const cache = new Map();
export function solidBg(hex) {
  if (cache.has(hex)) return cache.get(hex);
  let url = '';
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d');
    ctx.fillStyle = hex;
    ctx.fillRect(0, 0, 1, 1);
    url = `url(${c.toDataURL('image/png')}) 0 0 / 100% 100%, ${hex}`;
  } catch {
    url = hex;
  }
  cache.set(hex, url);
  return url;
}
