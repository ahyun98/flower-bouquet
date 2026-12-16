import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import ThemeSelect from './pages/ThemeSelect';
import BouquetBuilder from './pages/BouquetBuilder';
import MessageCard from './pages/MessageCard';
import Complete from './pages/Complete';
import Receive from './pages/Receive';
import Archive from './pages/Archive';
import Login from './pages/Login';

export default function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}
