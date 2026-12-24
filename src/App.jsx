import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import BouquetBuilder from './pages/BouquetBuilder';
import MessageCard from './pages/MessageCard';
import Complete from './pages/Complete';
import Receive from './pages/Receive';
import MyPage from './pages/MyPage';
import LoadingScreen from './components/Loading';
import Login from './pages/Login';
import { BouquetProvider } from './store/BouquetContext';
import './styles/petal.css';   // PETAL 디자인 덮어쓰기 (페이지 CSS 뒤)

// 미리보기 빌드(주소 변경이 막힌 환경)에서는 메모리 라우터 사용
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;

export default function App() {
  return (
    <BouquetProvider>
    <Router basename={import.meta.env.VITE_PREVIEW ? undefined : import.meta.env.BASE_URL}>
      <div className="app-frame">
      <Routes>
        <Route path="/" element={<Onboarding />} />
        <Route path="/build" element={<BouquetBuilder />} />
        <Route path="/message" element={<MessageCard />} />
        <Route path="/complete" element={<Complete />} />
        <Route path="/b/:id" element={<Receive />} />
        <Route path="/my" element={<MyPage />} />
        {/* 로딩 화면 미리보기 (실제로는 저장 중일 때 페이지 위에 띄움) */}
        <Route path="/loading" element={<div className="page"><LoadingScreen /></div>} />
        <Route path="/archive" element={<Navigate to="/my" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </div>
    </Router>
    </BouquetProvider>
  );
}
