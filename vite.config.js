import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // 이미지 주소 뒤에 붙는 배포 번호: 같은 이름으로 이미지를 바꿔도 폰 브라우저가 예전 이미지를 쓰지 않게
    __ASSET_V__: JSON.stringify(Date.now().toString(36)),
  },
})
