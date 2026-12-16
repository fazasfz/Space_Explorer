import { useEffect } from 'react';

export default function SlidePanel({ isOpen, title, onClose, children }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      <div
        className={`panel-overlay${isOpen ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />
      <div
        className={`slide-panel${isOpen ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-hidden={!isOpen}
      >
        <div className="panel-header">
          <h2>{title}</h2>
          <button type="button" className="panel-close" aria-label="Close panel" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="panel-body">{isOpen ? children : null}</div>
      </div>
    </>
  );
}

