import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const PAGE_TITLES = {
  '/tonight': "Tonight's Sky",
  '/my-sky': 'My Sky',
  '/observations': 'Observation Log',
  '/guide': 'Space Guide',
  '/credits': 'Cosmic Credits'
};

function formatElapsed(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function Header() {
  const location = useLocation();
  const { showToast } = useToast();
  const [startTime, setStartTime] = useState(() => Date.now());
  const [clock, setClock] = useState('00:00:00');

  useEffect(() => {
    setClock(formatElapsed(Date.now() - startTime));
    const interval = setInterval(() => {
      setClock(formatElapsed(Date.now() - startTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  const handleResetTimer = () => {
    setStartTime(Date.now());
    setClock('00:00:00');
    showToast('Session timer reset to 00:00:00.', 'info', 'MET Reset');
  };

  const title = PAGE_TITLES[location.pathname] || "Tonight's Sky";

  return (
    <header id="header">
      <div className="header-left">
        <div className="header-mobile-logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L9.5 8.5 3 6l4.5 5.5L2 17l7-1.5L12 22l3-6.5L22 17l-5.5-5.5L21 6l-6.5 2.5L12 2z" />
          </svg>
        </div>
        <span id="page-title">{title}</span>
        <span className="header-breadcrumb">/ SPACE EXPLORER 2.0</span>
      </div>

      <div className="header-right">
        <button
          type="button"
          className="mission-clock"
          onClick={handleResetTimer}
          aria-label="Mission elapsed time — click to reset"
          title="Session Mission Elapsed Time (click to reset)"
          style={{ cursor: 'pointer' }}
        >
          <span className="mission-clock-label">MET</span>
          <span id="mission-clock-value" className="mono">
            {clock}
          </span>
        </button>

        <button
          type="button"
          className="notif-btn"
          aria-label="System Status"
          onClick={() =>
            showToast('All telemetry arrays nominal. Sky feeds and Space Guide ready.', 'info', 'System Status')
          }
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="notif-badge" />
        </button>
      </div>
    </header>
  );
}
