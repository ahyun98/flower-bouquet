import { useEffect, useLayoutEffect, useRef, useState } from 'react';
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
import './BottomSheet.css';

/*
  바텀 시트 (iOS·토스 앱 같은 부드러운 모션)
  - 열기·닫기·제자리 복귀는 CSS 전환으로 → 폰이 화면 전용으로 처리해 이미지를 불러오는 중에도 끊기지 않음
  - 끌어내리기: 손가락을 그대로 따라옴
    · 플링(휙 내림): 조금만 끌어도 닫힘. 손을 뗀 속도에 맞춰 남은 거리를 내려감
    · 천천히 조금 끌다 놓으면 제자리로
    · 위로 끌면 고무줄처럼 버티다 돌아옴
    · 움직이는 중에 다시 잡을 수 있음
  - 목록이 스크롤돼 있으면 목록 스크롤이 먼저
  - peek: 뒤의 꽃다발이 보이게 시트를 낮게, 배경을 옅게
*/
// TODO(확인 필요): 토스 앱 실제 수치는 공개 자료로 확인하지 못함. iOS 시트와 같은 감속 곡선을 씀
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';   // 빠르게 출발해 길게 감속하며 멈춤
const OPEN_MS = 500;
const SNAP_MS = 420;
const FLING_V = 350;   // px/s 이상으로 내리면 플링으로 닫음

export default function BottomSheet({ open, onClose, children, label, peek = false }) {
  const [shown, setShown] = useState(open);
  const last = useRef(children);
  if (open) last.current = children;   // 닫히는 동안에도 내용이 그대로 보이게
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const backRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const m = useRef({ y: 0, until: 0, timer: 0, closing: false });   // 현재 위치·전환이 끝나는 시각

  const height = () => panelRef.current?.offsetHeight || 1;
  // ms: 전환 시간 (0이면 즉시, 끄는 중)
  const setY = (y, ms = 0, ease = EASE) => {
    const panel = panelRef.current; const back = backRef.current;
    if (reducedMotion()) ms = 0;
    m.current.y = y;
    m.current.until = ms ? performance.now() + ms : 0;
    const tr = ms ? `${ms}ms ${ease}` : 'none';
    if (panel) { panel.style.transition = ms ? `transform ${tr}` : 'none'; panel.style.transform = `translate3d(0, ${y}px, 0)`; }
    if (back) { back.style.transition = ms ? `opacity ${tr}` : 'none'; back.style.opacity = String(Math.max(0, Math.min(1, 1 - y / height()))); }
  };
  // 전환 중에 잡으면 지금 보이는 위치에서 멈춤
  const freeze = () => {
    const panel = panelRef.current;
    if (!panel || performance.now() >= m.current.until) return false;
    const y = new DOMMatrix(getComputedStyle(panel).transform).m42;
    clearTimeout(m.current.timer);
    setY(y);
    return true;
  };
  const dismiss = (velocity = 0) => {
    if (m.current.closing) return;
    m.current.closing = true;
    if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
    const dist = height() + 20 - m.current.y;
    // 플링: 손을 뗀 속도로 남은 거리를 내려감 (너무 빠르거나 느리지 않게)
    const ms = velocity > 0 ? Math.max(180, Math.min(360, (dist / velocity) * 1000 * 1.6)) : 320;
    setY(height() + 20, ms, velocity > 0 ? 'cubic-bezier(0.2, 0.7, 0.4, 1)' : 'cubic-bezier(0.32, 0, 0.67, 0)');
    clearTimeout(m.current.timer);
    m.current.timer = setTimeout(() => { m.current.closing = false; setShown(false); }, reducedMotion() ? 0 : ms);
  };

  useEffect(() => { if (open) setShown(true); }, [open]);

  // 열기: 화면 아래에서 시작해 부드럽게 올라옴
  useLayoutEffect(() => {
    if (!shown || !open) return;
    clearTimeout(m.current.timer);
    m.current.closing = false;
    if (rootRef.current) rootRef.current.style.pointerEvents = '';
    if (!freeze()) setY(m.current.y > 0 ? m.current.y : height());   // 처음 열 때는 화면 밖에서
    panelRef.current?.getBoundingClientRect();   // 시작 위치를 먼저 그리게 함
    setY(0, OPEN_MS);
  }, [shown, open]);   // eslint-disable-line react-hooks/exhaustive-deps

  // 닫기 (배경 누름·버튼·Esc 등 밖에서 open=false)
  useEffect(() => { if (!open && shown && !m.current.closing) { freeze(); dismiss(); } }, [open]);   // 플링으로 이미 닫는 중이면 그대로 둠   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => clearTimeout(m.current.timer), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // 끌기 (터치 + 마우스)
  useEffect(() => {
    const panel = panelRef.current;
    if (!shown || !panel) return undefined;
    let g = null;
    const scrollParent = (el) => {
      for (; el && el !== panel; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight) return el;
      }
      return null;
    };
    const rubber = (d) => -(1 - 1 / ((-d) * 0.55 / 80 + 1)) * 80;   // 위로 끌 때 버팀 (최대 약 80px)
    const start = (x, y, target) => {
      if (!open || m.current.closing) return;
      const sp = scrollParent(target);
      const moving = freeze();   // 움직이는 중이면 바로 잡음
      g = { x, y, base: m.current.y, can: moving || !sp || sp.scrollTop <= 0, drag: moving, samples: [[performance.now(), m.current.y]] };
    };
    const move = (x, y, e) => {
      if (!g || !g.can) return;
      const dy = y - g.y;
      if (!g.drag) {
        if (dy > 0 && e.cancelable) e.preventDefault();   // 맨 위에서 아래로: 브라우저 당겨서 새로고침 대신 시트를 끎
        if (Math.abs(dy) < 6) { if (Math.abs(x - g.x) > 8) g.can = false; return; }
        if (dy < 0 || Math.abs(x - g.x) > Math.abs(dy)) { g.can = false; return; }   // 위로·옆으로는 스크롤·버튼에 양보
        g.drag = true;
        g.y = y; g.base = m.current.y;   // 끌기 시작 지점에서 튀지 않게
      }
      if (e.cancelable) e.preventDefault();
      const raw = g.base + (y - g.y);
      setY(raw < 0 ? rubber(raw) : raw);
      g.samples.push([performance.now(), m.current.y]);
      if (g.samples.length > 6) g.samples.shift();
    };
    const end = () => {
      if (!g) return;
      const { drag, samples } = g;
      g = null;
      if (!drag) return;
      // 클릭으로 이어지지 않게 한 번 막음
      // (시트 밖에서 손을 떼면 배경 클릭으로 닫히지 않게 화면 전체에서 막음)
      const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      window.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 60);
      // 손을 뗀 속도 (최근 100ms)
      const now = performance.now();
      const recent = samples.filter(([t]) => now - t < 100);
      const [t0, y0] = recent[0] || samples[samples.length - 1];
      const v = now - t0 > 0 ? ((m.current.y - y0) / (now - t0)) * 1000 : 0;   // px/s
      // 플링(빠르게 아래로)이거나 절반 가까이 내렸으면 닫기
      if (v > FLING_V || (m.current.y > height() * 0.45 && v > -200)) {
        dismiss(Math.max(v, 0));
        closeRef.current();
      } else {
        setY(0, SNAP_MS);
      }
    };
    const ts = (e) => start(e.touches[0].clientX, e.touches[0].clientY, e.target);
    const tm = (e) => move(e.touches[0].clientX, e.touches[0].clientY, e);
    const md = (e) => { if (e.button === 0) start(e.clientX, e.clientY, e.target); };
    const mm = (e) => move(e.clientX, e.clientY, e);
    panel.addEventListener('touchstart', ts, { passive: true });
    panel.addEventListener('touchmove', tm, { passive: false });
    panel.addEventListener('touchend', end);
    panel.addEventListener('touchcancel', end);
    panel.addEventListener('mousedown', md);
    window.addEventListener('mousemove', mm);
    window.addEventListener('mouseup', end);
    return () => {
      panel.removeEventListener('touchstart', ts);
      panel.removeEventListener('touchmove', tm);
      panel.removeEventListener('touchend', end);
      panel.removeEventListener('touchcancel', end);
      panel.removeEventListener('mousedown', md);
      window.removeEventListener('mousemove', mm);
      window.removeEventListener('mouseup', end);
    };
  }, [shown, open]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!shown) return null;
  return (
    <div ref={rootRef} className={`sheet${peek ? ' sheet--peek' : ''}`} onClick={() => open && onClose()}>
      <div className="sheet__back" ref={backRef} aria-hidden="true" />
      <div
        ref={panelRef}
        className="sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__handle" aria-hidden="true" />
        {open ? children : last.current}
      </div>
    </div>
  );
}
