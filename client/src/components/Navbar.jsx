import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { path: '/dashboard', label: '📊 Dashboard', id: 'nav-dashboard' },
  { path: '/real-match', label: '📝 Real Match', id: 'nav-real-match' },
  { path: '/simulator', label: '🎮 Simulator',  id: 'nav-simulator' },
  { path: '/history',   label: '📋 History',    id: 'nav-history' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  if (!user) return null;

  return (
    <nav
      style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(4, 8, 16, 0.88)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(124, 58, 237, 0.2)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 no-underline flex-shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
              <span style={{ fontSize: '1rem' }}>🏏</span>
            </div>
            <span className="font-bold text-xl gradient-text">CricPath</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ path, label, id }) => (
              <Link
                key={path}
                to={path}
                id={id}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 no-underline"
                style={{
                  color: isActive(path) ? '#00FF87' : '#94A3B8',
                  background: isActive(path) ? 'rgba(0,255,135,0.08)' : 'transparent',
                }}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Desktop: Profile dropdown */}
          <div className="hidden md:flex items-center gap-3 relative">
            <button
              id="btn-profile-dropdown"
              onClick={() => setProfileOpen(!profileOpen)}
              className="glass-card px-3 py-1.5 flex items-center gap-2 transition-all duration-200"
              style={{
                cursor: 'pointer',
                border: profileOpen ? '1px solid rgba(124,58,237,0.5)' : undefined,
              }}
            >
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                   style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)' }}>
                {user.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="text-sm text-slate-300 font-medium">{user.name}</span>
              <svg className="w-3 h-3 text-slate-500 transition-transform duration-200"
                   style={{ transform: profileOpen ? 'rotate(180deg)' : 'rotate(0)' }}
                   fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown */}
            {profileOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-44 glass-card py-1 animate-slide-up"
                style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.5)' }}
              >
                <Link
                  to="/profile"
                  id="nav-profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm no-underline transition-colors duration-150"
                  style={{ color: '#94A3B8' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.background = 'transparent'; }}
                >
                  👤 Profile
                </Link>
                <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '4px 0' }} />
                <button
                  id="btn-logout"
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-left transition-colors duration-150"
                  style={{ color: '#FCA5A5', background: 'transparent', border: 'none', cursor: 'pointer' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  🚪 Sign Out
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg"
            style={{ color: '#94A3B8' }}
            onClick={() => { setMenuOpen(!menuOpen); setProfileOpen(false); }}
            aria-label="Toggle menu"
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen
                ? <><line x1="4" y1="4" x2="16" y2="16"/><line x1="16" y1="4" x2="4" y2="16"/></>
                : <><line x1="3" y1="6" x2="17" y2="6"/><line x1="3" y1="10" x2="17" y2="10"/><line x1="3" y1="14" x2="17" y2="14"/></>
              }
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-1 animate-slide-up">
            {NAV_LINKS.map(({ path, label }) => (
              <Link key={path} to={path} onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 rounded-lg text-sm font-medium no-underline transition-all"
                style={{ color: isActive(path) ? '#00FF87' : '#94A3B8', background: isActive(path) ? 'rgba(0,255,135,0.08)' : 'transparent' }}>
                {label}
              </Link>
            ))}
            <Link to="/profile" onClick={() => setMenuOpen(false)}
              className="block px-4 py-2.5 rounded-lg text-sm font-medium no-underline"
              style={{ color: '#94A3B8' }}>
              👤 Profile
            </Link>
            <button onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium"
              style={{ color: '#FCA5A5', background: 'transparent', border: 'none' }}>
              🚪 Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Backdrop for dropdown */}
      {profileOpen && (
        <div className="fixed inset-0 z-[-1]" onClick={() => setProfileOpen(false)} />
      )}
    </nav>
  );
}
