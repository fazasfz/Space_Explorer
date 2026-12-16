import { useEffect, useState } from 'react';

export default function ConfirmModal({ isOpen, title = 'Confirm Action', message, onConfirm, onCancel }) {
  const [clicks, setClicks] = useState(0);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setClicks(0);
      setShaking(false);
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const handleConfirmClick = () => {
    if (clicks >= 1) {
      setClicks(0);
      onConfirm();
    } else {
      setClicks(1);
      setShaking(true);
      setTimeout(() => setShaking(false), 400);
    }
  };

  return (
    <div
      className="modal-overlay open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal-box" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" aria-label="Close" onClick={onCancel}>
            ✕
          </button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {message}
          </p>
          {clicks === 1 && (
            <p
              style={{
                color: 'var(--accent-warn)',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                marginTop: '8px'
              }}
            >
              Click Confirm again to permanently proceed.
            </p>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn btn-danger${shaking ? ' animate-shake' : ''}`}
            onClick={handleConfirmClick}
          >
            {clicks >= 1 ? 'Confirm Delete' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}

