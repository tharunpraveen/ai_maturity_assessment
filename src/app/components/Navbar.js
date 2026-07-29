'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '../AuthContext';
import { useTheme } from '../ThemeContext';

function NavbarContent() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get('tab') || 'stats';
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [currentArea, setCurrentArea] = useState('Requirements');

  React.useEffect(() => {
    const handleAreaChange = (e) => {
      if (e.detail) {
        setCurrentArea(e.detail);
      }
    };
    window.addEventListener('assessment-area-change', handleAreaChange);
    return () => window.removeEventListener('assessment-area-change', handleAreaChange);
  }, []);

  const selectArea = (area) => {
    setCurrentArea(area);
    window.dispatchEvent(new CustomEvent('navbar-area-change', { detail: area }));
  };

  const isAdmin = user && (user.email === 'admin@sdlc.com' || user.role === 'admin');

  const isLinkActive = (link) => {
    if (link.href.includes('?tab=')) {
      const [path, query] = link.href.split('?tab=');
      return pathname === path && currentTab === query;
    }
    return pathname === link.href;
  };

  const navLinks = user ? [
    ...(isAdmin ? [
      { href: '/admin?tab=stats', label: 'Stats & Reports', admin: true },
      { href: '/admin?tab=questions', label: 'Question Database', admin: true }
    ] : [{ href: '/dashboard', label: 'Dashboard' }]),
    ...(isAdmin ? [] : [{ href: '/assessment', label: 'New Assessment' }]),
  ] : [];

  if (pathname === '/assessment' || pathname?.startsWith('/report')) {
    return null;
  }

  return (
    <nav className="navbar-premium">
      <div className="container d-flex align-items-center h-100" style={{ gap: '0' }}>
        {/* Brand */}
        <Link href="/" className="navbar-brand me-4" onClick={() => setMenuOpen(false)}>
          <img 
            src="/favicon.png" 
            alt="SDLC Logo" 
            className="nav-logo-icon" 
            style={{ background: 'transparent', width: '30px', height: '30px', objectFit: 'contain' }} 
          />
          <span style={{ color: 'var(--text-primary)' }}>SDLC AI Maturity Assessment</span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="navbar-nav d-none d-lg-flex flex-row me-auto h-100">
          {navLinks.map(link => {
            const isActive = isLinkActive(link);
            return (
              <li className="nav-item" key={link.href}>
                <Link
                  href={link.href}
                  id={link.label === 'Dashboard' ? 'tour-dashboard' : link.label === 'New Assessment' ? 'tour-start-assessment' : undefined}
                  className={`nav-link${isActive ? ' active' : ''}${link.admin ? ' admin-link' : ''}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right Controls */}
        <div className="d-flex align-items-center gap-2 ms-auto">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label="Toggle Theme"
            style={{ border: '1px solid var(--border-subtle)' }}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {user ? (
            <div className="d-none d-md-flex align-items-center gap-2 position-relative">
              {/* User Profile Info Trigger */}
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="navbar-user-trigger"
              >
                <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                  {user.name || user.email?.split('@')[0]}
                </span>
                <div className="avatar-circle" style={{ width: '32px', height: '32px', fontSize: '0.82rem', boxShadow: 'none' }}>
                  {(user.name || user.email)?.[0]?.toUpperCase() || 'U'}
                </div>
              </button>

              {/* Dropdown Menu Overlay */}
              {dropdownOpen && (
                <>
                  <div
                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 }}
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="dropdown-menu-premium">
                    <div className="dropdown-header-premium">
                      <div className="avatar-circle-sm">
                        {(user.name || user.email)?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div className="user-meta">
                        <span className="user-name">{user.name || 'User'}</span>
                        <span className="user-email">{user.email}</span>
                      </div>
                    </div>
                    {!isAdmin && (
                      <Link
                        href="/dashboard?tab=profile"
                        className="dropdown-item-premium"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                          <circle cx="12" cy="12" r="3" />
                          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                        Profile Settings
                      </Link>
                    )}
                    <div className="dropdown-divider-premium" />
                    <button
                      onClick={() => { logout(); setDropdownOpen(false); }}
                      className="dropdown-item-premium danger"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="d-none d-md-flex gap-2">
              <Link href="/login" className="btn-premium-outline" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                Log in
              </Link>
              <Link href="/signup" className="btn-premium" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                Sign up
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            className="d-lg-none theme-toggle-btn ms-1"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            style={{ fontSize: '1.1rem' }}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {menuOpen && (
        <div
          style={{
            position: 'absolute',
            top: '60px',
            left: 0,
            right: 0,
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '12px 16px',
            zIndex: 999,
          }}
        >
          {navLinks.map(link => {
            const isActive = isLinkActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="d-block py-2"
                style={{
                  color: isActive
                    ? 'var(--green-primary)'
                    : (link.admin ? 'var(--green-bright)' : 'var(--text-secondary)'),
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.95rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  textDecoration: 'none'
                }}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            );
          })}
          {user ? (
            <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div className="avatar-circle" style={{ width: '36px', height: '36px', fontSize: '0.85rem' }}>
                  {(user.name || user.email)?.[0]?.toUpperCase() || 'U'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.name || 'User'}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user.email}
                  </span>
                </div>
              </div>
              {!isAdmin && (
                <Link
                  href="/dashboard?tab=profile"
                  className="d-flex align-items-center gap-2 py-2"
                  style={{
                    color: 'var(--text-secondary)',
                    fontWeight: 500,
                    fontSize: '0.95rem',
                    textDecoration: 'none'
                  }}
                  onClick={() => setMenuOpen(false)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  Profile Settings
                </Link>
              )}
              <button
                onClick={() => { logout(); setMenuOpen(false); }}
                className="d-flex align-items-center gap-2 py-2 w-100"
                style={{
                  color: 'var(--danger)',
                  fontWeight: 500,
                  fontSize: '0.95rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                  paddingLeft: 0
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--danger)' }}>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Sign out
              </button>
            </div>
          ) : (
            <div className="d-flex gap-2 mt-2">
              <Link href="/login" className="btn-premium-outline w-50 justify-content-center" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link href="/signup" className="btn-premium w-50 justify-content-center" onClick={() => setMenuOpen(false)}>Sign up</Link>
            </div>
          )}
        </div>
      )}

    </nav>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={
      <nav className="navbar-premium">
        <div className="container d-flex align-items-center h-100">
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>SDLC AI Maturity Assessment</span>
        </div>
      </nav>
    }>
      <NavbarContent />
    </Suspense>
  );
}
