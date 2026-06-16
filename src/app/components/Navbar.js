'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../AuthContext';
import { useTheme } from '../ThemeContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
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

  const navLinks = user ? [
    ...(isAdmin ? [{ href: '/admin', label: 'Admin Console', admin: true }] : [{ href: '/dashboard', label: 'Dashboard' }]),
    ...(isAdmin ? [] : [{ href: '/assessment', label: 'New Assessment' }]),
  ] : [];

  if (pathname === '/assessment') {
    return (
      <nav className="navbar-premium">
        <div className="container d-flex align-items-center justify-content-between h-100">
          {/* Left: AI maturity index logo */}
          <Link href="/" className="d-flex align-items-center" style={{ textDecoration: 'none' }}>
            <div style={{
              background: 'var(--green-primary)',
              color: '#ffffff',
              fontWeight: '800',
              fontSize: '0.85rem',
              width: '28px',
              height: '28px',
              borderRadius: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '10px',
            }}>
              AI
            </div>
            <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
              AI maturity index
            </span>
          </Link>

          {/* Center: circular step indicators */}
          <div className="d-flex align-items-center gap-2">
            {['Requirements', 'Architecture', 'Development', 'Testing', 'Deployment'].map((area, idx) => {
              const stepNum = idx + 1;
              const isActive = currentArea === area;
              return (
                <button
                  key={area}
                  onClick={() => selectArea(area)}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    border: isActive ? '1px solid var(--border-default)' : '1px solid transparent',
                    background: isActive ? 'var(--bg-hover)' : 'transparent',
                    color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: isActive ? '700' : '500',
                    fontSize: '0.8rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all var(--transition)',
                  }}
                  title={area}
                >
                  {stepNum}
                </button>
              );
            })}
          </div>

          {/* Right: controls */}
          <div className="d-flex align-items-center gap-3">
            {user && (
              <div className="d-none d-md-flex align-items-center gap-2 position-relative">
                {/* User Profile Info Trigger */}
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="d-flex align-items-center gap-2.5"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'right'
                  }}
                >
                  <div className="d-flex flex-column align-items-end" style={{ lineHeight: '1.2' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                      {user.name || user.email?.split('@')[0]}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                      Welcome back, {user.name ? user.name.split(' ')[0] : 'User'}
                    </span>
                  </div>
                  <div className="avatar-circle" style={{ width: '32px', height: '32px', fontSize: '0.82rem', boxShadow: 'none' }}>
                    {(user.name || user.email)?.[0]?.toUpperCase() || 'U'}
                  </div>
                </button>

                {/* Dropdown Menu Overlay */}
                {dropdownOpen && (
                  <>
                    <div
                      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 }}
                      onClick={(e) => { e.stopPropagation(); setDropdownOpen(false); }}
                    />
                    <div
                      className="fade-in"
                      style={{
                        position: 'absolute',
                        top: '42px',
                        right: 0,
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        width: '200px',
                        boxShadow: 'var(--shadow-md)',
                        padding: '8px 0',
                        zIndex: 999
                      }}
                    >
                      <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.name || 'User'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {user?.email || 'user@sdlc.com'}
                        </div>
                      </div>
                      <Link
                        href="/dashboard?tab=profile"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 16px',
                          fontSize: '0.85rem',
                          color: 'var(--text-primary)',
                          textDecoration: 'none'
                        }}
                        onClick={() => setDropdownOpen(false)}
                      >
                        ⚙️ Profile Settings
                      </Link>
                      <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />
                      <button
                        onClick={() => { logout(); setDropdownOpen(false); }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 16px',
                          width: '100%',
                          background: 'none',
                          border: 'none',
                          textAlign: 'left',
                          fontSize: '0.85rem',
                          color: 'var(--danger)',
                          cursor: 'pointer'
                        }}
                      >
                        🚪 Sign out
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar-premium">
      <div className="container d-flex align-items-center h-100" style={{ gap: '0' }}>
        {/* Brand */}
        <Link href="/" className="navbar-brand me-4" onClick={() => setMenuOpen(false)}>
          <span className="nav-logo-icon">Σ</span>
          <span style={{ color: 'var(--text-primary)' }}>SDLC AI Maturity Assessment</span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="navbar-nav d-none d-lg-flex flex-row me-auto h-100">
          {navLinks.map(link => (
            <li className="nav-item" key={link.href}>
              <Link
                href={link.href}
                className={`nav-link${pathname === link.href ? ' active' : ''}${link.admin ? ' admin-link' : ''}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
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
                className="d-flex align-items-center gap-2.5"
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  textAlign: 'right'
                }}
              >
                <div className="d-flex flex-column align-items-end" style={{ lineHeight: '1.2' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                    {user.name || user.email?.split('@')[0]}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    Welcome back, {user.name ? user.name.split(' ')[0] : 'User'}
                  </span>
                </div>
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
                  <div
                    className="fade-in"
                    style={{
                      position: 'absolute',
                      top: '42px',
                      right: 0,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                      width: '200px',
                      boxShadow: 'var(--shadow-md)',
                      padding: '8px 0',
                      zIndex: 999
                    }}
                  >
                    <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '6px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.name || 'User'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user.email}
                      </div>
                    </div>
                    <Link
                      href="/dashboard?tab=profile"
                      className="dropdown-item-premium"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        textDecoration: 'none'
                      }}
                      onClick={() => setDropdownOpen(false)}
                    >
                      <span>⚙️</span> Profile Settings
                    </Link>
                    <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '6px 0' }} />
                    <button
                      onClick={() => { logout(); setDropdownOpen(false); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 16px',
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        fontSize: '0.85rem',
                        color: 'var(--danger)',
                        cursor: 'pointer'
                      }}
                    >
                      <span>🚪</span> Sign out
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
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="d-block py-2"
              style={{
                color: link.admin ? 'var(--green-bright)' : 'var(--text-secondary)',
                fontWeight: 500,
                fontSize: '0.95rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={() => { logout(); setMenuOpen(false); }}
              style={{ color: 'var(--danger)', fontWeight: 500, fontSize: '0.95rem', background: 'none', border: 'none', padding: '8px 0', cursor: 'pointer' }}
            >
              Sign out
            </button>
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
