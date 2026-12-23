import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BouquetPreview from '../components/BouquetPreview';
import { IconBack, IconUser } from '../components/Icons';
import { getHistory } from '../lib/history';
import { decodeBouquet } from '../lib/shareLink';
import '../components/StepHeader.css';
import './MyPage.css';

const PREVIEW_BG = { background: `url(${import.meta.env.BASE_URL}images/ui/bg-light.png) 0 0 / 100% 100%` };
const TABS = [['sent', '보낸 꽃'], ['received', '받은 꽃']];

// 내 꽃함 (개인 페이지): 보낸 꽃 / 받은 꽃
// TODO(확인 필요): 디자인 시안 전 임시 화면. 서버·로그인 전이라 이 기기에 저장된 것만 보임
export default function MyPage() {
  const navigate = useNavigate();
  const history = useMemo(() => getHistory(), []);
  const [tab, setTab] = useState('sent');
  const list = history[tab];
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/build'));

  return (
    <div className="my">
      <header className="builder__header my__header">
        <div className="builder__side">
          <button type="button" className="icon-btn" onClick={back} aria-label="뒤로"><IconBack /></button>
        </div>
        <h1 className="builder__title">내 꽃함</h1>
        <div className="builder__side" />
      </header>

      <div className="my__scroll">
        <section className="my__profile">
          <span className="my__avatar"><IconUser /></span>
          <div className="my__who">
            <strong>로그인하지 않았어요</strong>
            <span>지금은 이 기기에만 저장돼요. 로그인하면 다른 기기에서도 볼 수 있어요</span>
          </div>
          <button type="button" className="my__login" onClick={() => navigate('/login', { state: { from: '/my' } })}>로그인</button>
        </section>

        <div className="my__tabs" role="tablist" aria-label="내 꽃함">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id}
              className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>
              {label} <em>{history[id].length}</em>
            </button>
          ))}
        </div>

        {list.length ? (
          <ul className="my__grid">
            {list.map((item) => <Item key={item.id} item={item} kind={tab} onOpen={() => navigate(`/b/${item.id}`)} />)}
          </ul>
        ) : (
          <div className="my__empty">
            <p>{tab === 'sent' ? '아직 건넨 꽃다발이 없어요' : '아직 받은 꽃다발이 없어요'}</p>
            <button type="button" className="builder__next" onClick={() => navigate('/build')}>꽃다발 만들기</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Item({ item, kind, onOpen }) {
  const data = useMemo(() => decodeBouquet(item.id), [item.id]);
  if (!data) return null;
  const who = kind === 'sent' ? (item.to ? `${item.to}에게` : '받는 분 없음') : (item.from ? `${item.from}님에게서` : '보낸 분 없음');
  const d = new Date(item.at);
  return (
    <li>
      <button type="button" className="my__item" onClick={onOpen}>
        <span className="my__thumb" style={PREVIEW_BG}><BouquetPreview state={data} className="my__canvas" /></span>
        <strong>{who}</strong>
        <span>{d.getFullYear()}.{d.getMonth() + 1}.{d.getDate()}</span>
      </button>
    </li>
  );
}
