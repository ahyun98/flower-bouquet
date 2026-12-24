import { useEffect, useRef, useState } from 'react';
import './BottomSheet.css';

const CLOSE_MS = 260;

/*
  바텀 시트
  - 열 때: 아래에서 위로 올라옴 / 닫을 때: 아래로 스르륵 내려간 뒤 사라짐
  - 아래로 끌어내리면 닫힘 (조금만 끌면 제자리로). 목록이 스크롤돼 있으면 목록 스크롤이 먼저
  - peek: 뒤의 꽃다발이 보이게 시트를 낮게, 배경을 옅게
*/
export default function BottomSheet({ open, onClose, children, label, peek = false }) {
  const [shown, setShown] = useState(open);
  const [closing, setClosing] = useState(false);
  const last = useRef(children);
  if (open) last.current = children;   // 닫히는 동안에도 내용이 그대로 보이게
  const panelRef = useRef(null);
  const backRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) { setShown(true); setClosing(false); return undefined; }
    if (!shown) return undefined;
    setClosing(true);
    const t = setTimeout(() => { setShown(false); setClosing(false); }, CLOSE_MS);
    return () => clearTimeout(t);
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // 끌어내려 닫기 (터치 + 마우스)
  useEffect(() => {
    const panel = panelRef.current;
    if (!shown || !panel) return undefined;
    let g = null;   // 끄는 중인 상태
    const scrollParent = (el) => {
      for (; el && el !== panel; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight) return el;
      }
      return null;
    };
    const start = (x, y, target) => {
      if (!open) return;
      const sp = scrollParent(target);
      g = { x, y, t: Date.now(), can: !sp || sp.scrollTop <= 0, drag: false, dy: 0 };
    };
    const move = (x, y, e) => {
      if (!g || !g.can) return;
      const dy = y - g.y;
      const ax = Math.abs(x - g.x);
      // 목록 맨 위에서 아래로 끄는 중이면 브라우저 스크롤(당겨서 새로고침 등) 대신 시트를 끎
      if (dy > 0 && e.cancelable) e.preventDefault();
      if (!g.drag) {
        if (dy < 8) { if (ax > 8 || dy < -8) g.can = false; return; }   // 위로·옆으로 움직이면 끌기 아님
        if (ax > dy) { g.can = false; return; }
        g.drag = true;
        panel.style.transition = 'none';
      }
      g.dy = Math.max(0, dy);
      panel.style.transform = `translateY(${g.dy}px)`;
      if (backRef.current) backRef.current.style.opacity = String(1 - Math.min(1, g.dy / panel.offsetHeight) * 0.8);
    };
    const end = () => {
      if (!g) return;
      const { drag, dy, t } = g;
      g = null;
      if (!drag) return;
      // 클릭으로 이어지지 않게 한 번 막음
      const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
      panel.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => panel.removeEventListener('click', stop, { capture: true }), 50);
      const fast = dy / Math.max(1, Date.now() - t) > 0.6;
      panel.style.transition = '';
      if (dy > panel.offsetHeight * 0.25 || (fast && dy > 30)) {
        closeRef.current();   // 지금 위치에서 이어서 내려감
      } else {
        panel.style.transform = '';
        if (backRef.current) backRef.current.style.opacity = '';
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
  }, [shown, open]);

  if (!shown) return null;
  return (
    <div className={`sheet${peek ? ' sheet--peek' : ''}${closing ? ' is-closing' : ''}`} onClick={() => open && onClose()}>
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
