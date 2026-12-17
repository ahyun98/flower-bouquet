import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import StepHeader from '../components/StepHeader';
import BouquetPreview from '../components/BouquetPreview';
import CardView from '../components/CardView';
import { ensureCardFonts } from '../data/cards';
import { materialSummary } from '../lib/catalog';
import { useBouquet, flowerTotal, leafTotal } from '../store/BouquetContext';
import './Complete.css';

const PREVIEW_BG = { background: `url(${import.meta.env.BASE_URL}images/ui/bg-light.png) 0 0 / 100% 100%` };

export default function Complete() {
  const navigate = useNavigate();
  const { state } = useBouquet();
  const m = state.message;

  useEffect(() => { ensureCardFonts(); }, []);

  if (flowerTotal(state) === 0) return <Navigate to="/build" replace />;
  const hasCard = m.text.trim().length > 0;   // 메시지를 안 쓰면 카드 없이 건넴
  const attach = hasCard && m.delivery === 'attach';
  // 로그인 후 돌아올 곳과 하려던 일
  const login = (intent) => navigate('/login', { state: { from: '/complete', intent } });

  return (
    <div className="done">
      <StepHeader step={2} title="완성" onBack={() => navigate('/message')} />

      <div className="done__scroll">
        <p className="done__lead">{m.to ? `${m.to}에게 건넬` : '건넬'} 꽃다발이 완성됐어요</p>

        <section className="done__stage" style={PREVIEW_BG}>
          <BouquetPreview state={state} className="done__bouquet" />
          {attach && <CardView message={m} side="cover" size="mini" className="done__tucked" />}
        </section>

        <p className="done__summary">
          꽃 {flowerTotal(state)}송이 · 잎 {leafTotal(state)} · {materialSummary(state)}
        </p>

        {/* 카드 (메시지를 썼을 때만) */}
        {hasCard ? (
        <section className="done__cardsec">
          <h2 className="done__h">{attach ? '꽃다발에 꽂힌 카드' : '따로 전달되는 카드'}</h2>
          <CardView message={m} side="inside" className="done__card" />
          <button type="button" className="done__edit" onClick={() => navigate('/message')}>카드 다시 쓰기</button>
        </section>
        ) : (
          <button type="button" className="done__edit done__addcard" onClick={() => navigate('/message')}>
            카드 없이 건네요 · 카드 쓰러 가기
          </button>
        )}

        {/* 로그인 안내 */}
        <section className="done__login">
          <p className="done__logintitle">링크로 건네려면 로그인이 필요해요</p>
          <p className="done__logintext">
            로그인하면 꽃다발을 링크로 공유하고,<br />보관함에 저장해 언제든 다시 볼 수 있어요.
          </p>
        </section>
      </div>

      <footer className="done__footer">
        <button type="button" className="done__secondary" onClick={() => login('save')}>보관하기</button>
        <button type="button" className="builder__next done__primary" onClick={() => login('share')}>
          로그인하고 링크 만들기
        </button>
      </footer>
    </div>
  );
}
