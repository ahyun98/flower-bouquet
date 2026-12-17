import { BrowserRouter, MemoryRouter, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import ThemeSelect from './pages/ThemeSelect';
import BouquetBuilder from './pages/BouquetBuilder';
import MessageCard from './pages/MessageCard';
import Complete from './pages/Complete';
import Receive from './pages/Receive';
import Archive from './pages/Archive';
import Login from './pages/Login';

// 미리보기 빌드(주소 변경이 막힌 환경)에서는 메모리 라우터 사용
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;

export default function App() {
  return (
    <Router basename={import.meta.env.VITE_PREVIEW ? undefined : import.meta.env.BASE_URL}>
      <div className="app-frame">
      <Routes>
        <Route path="/" element={<Onboarding />} />
        <Route path="/theme" element={<ThemeSelect />} />
        <Route path="/build" element={<BouquetBuilder />} />
        <Route path="/message" element={<MessageCard />} />
        <Route path="/complete" element={<Complete />} />
        <Route path="/b/:id" element={<Receive />} />
        <Route path="/archive" element={<Archive />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </div>
    </Router>
  );
}
