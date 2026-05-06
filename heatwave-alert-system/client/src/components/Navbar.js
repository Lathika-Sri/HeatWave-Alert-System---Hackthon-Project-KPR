import React from 'react';

const NAV_ITEMS = [
  { id: 'form',    label: 'Risk Check',    icon: '🔍' },
  { id: 'weather', label: 'Live Weather',  icon: '🌤' },
  { id: 'ai',      label: 'AI Prediction', icon: '🧠' },
  { id: 'sms',     label: 'SMS Alerts',    icon: '📱' },
  { id: 'history', label: 'History',       icon: '📜' },
  { id: 'about',   label: 'How it Works',  icon: '⚙️' },
];

const Navbar = ({ currentView, onViewChange }) => (
  <nav className="navbar">
    <div className="navbar-inner">
      <div className="logo-wrap">
        <div className="logo-icon">🌡</div>
        <span className="logo-name">Heat<em>Guard</em></span>
        <span className="logo-version">v2.0</span>
      </div>

      <div className="nav-center">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${currentView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
            title={item.label}
          >
            <span className="nav-btn-icon">{item.icon}</span>
            <span className="nav-btn-label">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="nav-right">
        <div className="nav-live">
          <span className="live-dot" />
          <span>Live System</span>
        </div>
        <span className="nav-pill">AI + GPS ⚡</span>
      </div>
    </div>
  </nav>
);

export default Navbar;
