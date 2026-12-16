import { useLocation, useNavigate } from 'react-router-dom';

export default function GuideFab() {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide the floating button when already on the Space Guide page
  if (location.pathname === '/guide') {
    return null;
  }

  // Offset vertically on Observation Log so it never collides with the existing "+" FAB
  const isObservations = location.pathname === '/observations';

  return (
    <button
      type="button"
      className={`guide-fab${isObservations ? ' guide-fab-stacked' : ''}`}
      onClick={() => navigate('/guide')}
      aria-label="Open Space Guide AI Assistant"
      title="Ask Space Guide AI"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
      </svg>
      <span className="guide-fab-tooltip">Space Guide</span>
    </button>
  );
}

