import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BouquetPreview from '../components/BouquetPreview';
import CardView from '../components/CardView';
import { ensureCardFonts } from '../data/cards';
import { decodeBouquet } from '../lib/shareLink';
import { addReceived } from '../lib/history';
import './Receive.css';

const PREVIEW_BG = { background: `url(${import.meta.env.BASE_URL}images/ui/bg-light.png) 0 0 / 100% 100%` };

// 받는 페이지 (임시: 디자인 시안 전, 펼치는 애니메이션 없이 꽃다발과 카드만 보여줌)
export default function Receive() {
  const { id } = useParams();
  const navigate = useNavigate();
  const data = useMemo(() => decodeBouquet(id || ''), [id]);
  useEffect(() => { ensureCardFonts(); }, []);
  useEffect(() => { if (data) addReceived(id, data); }, [id, data]);   // 받은 꽃다발은 내 꽃함 '받은 꽃'에 기록
  const [opened, setOpened] = useState(false);   // 받은 카드: 잠시 뒤 스르르 펼쳐짐
  useEffect(() => { const t = setTimeout(() => setOpened(true), 1200); return () => clearTimeout(t); }, []);

  if (!data) {
    return (
      <div className="recv recv--empty">
        <p className="recv__lead">꽃다발을 찾을 수 없어요</p>
        <p className="recv__sub">링크가 잘렸거나 잘못된 주소일 수 있어요</p>
        <button type="button" className="builder__next recv__cta" onClick={() => navigate('/')}>꽃다발 만들러 가기</button>
      </div>
    );
  }

  const m = data.message;
  const attach = m && m.delivery === 'attach';
  return (
    <div className="recv">
      <div className="recv__scroll">
        <p className="recv__lead">
          {m?.from ? `${m.from}님이 ` : ''}꽃다발을 건넸어요
        </p>
        <section className="recv__stage" style={PREVIEW_BG}>
          <BouquetPreview state={data} className="recv__bouquet" />
          {attach && <CardView message={m} side="cover" size="mini" className="recv__tucked" />}
        </section>
        {m && (
          <section className="recv__cardsec">
            <CardView message={m} side={opened ? 'inside' : 'cover'} className="recv__card" />
          </section>
        )}
      </div>
      <footer className="recv__footer">
        <button type="button" className="builder__next recv__cta" onClick={() => navigate('/')}>나도 꽃 건네기</button>
      </footer>
    </div>
  );
}
