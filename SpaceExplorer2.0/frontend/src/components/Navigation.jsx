import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  {
    to: '/tonight',
    label: 'Tonight',
    shortLabel: 'Tonight',
    ariaLabel: "Tonight's Sky",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    )
  },
  {
    to: '/my-sky',
    label: 'My Sky',
    shortLabel: 'My Sky',
    ariaLabel: 'My Sky Interactive Map',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        <line x1="3" y1="12" x2="21" y2="12" />
      </svg>
    )
  },
  {
    to: '/observations',
    label: 'Observation Log',
    shortLabel: 'Log',
    ariaLabel: 'Observation Log',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="3" />
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="2" x2="12" y2="5" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="2" y1="12" x2="5" y2="12" />
        <line x1="19" y1="12" x2="22" y2="12" />
      </svg>
    )
  },
  {
    to: '/guide',
    label: 'Space Guide',
    shortLabel: 'Guide',
    ariaLabel: 'Space Guide AI Chat',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    )
  },
  {
    to: '/credits',
    label: 'Cosmic Credits',
    shortLabel: 'Credits',
    ariaLabel: 'Cosmic Credits and Data Sources',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
      </svg>
    )
  }
];

export default function Navigation() {
  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside id="sidebar" role="navigation" aria-label="Main navigation">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L9.5 8.5 3 6l4.5 5.5L2 17l7-1.5L12 22l3-6.5L22 17l-5.5-5.5L21 6l-6.5 2.5L12 2z" />
            </svg>
          </div>
          <span className="sidebar-logo-text">SPACE EXPLORER</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              aria-label={item.ariaLabel}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <div className="nav-icon">{item.icon}</div>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-version">v2.0.0 · SPACEEXPLORER</div>
      </aside>

      {/* Mobile-first bottom tab bar */}
      <nav id="mobile-nav" role="navigation" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            aria-label={item.ariaLabel}
            className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}
          >
            <span className="mobile-nav-icon">{item.icon}</span>
            <span className="mobile-nav-label">{item.shortLabel}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}

