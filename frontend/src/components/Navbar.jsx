import React, { useState } from 'react';
import {
  Film,
  MapPin,
  Search,
  User,
  Ticket,
  ShieldCheck,
  Building2,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Compass,
  Crown,
  Tag,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({
  selectedCity,
  onOpenCityModal,
  searchQuery,
  onSearchChange,
  onOpenAuth,
  onOpenBookings,
  currentView,
  onViewChange,
  onReplayIntro,
}) {
  const { user, isAuthenticated, logout, isAdmin, isTheaterManager, quickSwitchRole } = useAuth();
  const [userDropdown, setUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const goSection = (view, hashId) => {
    onViewChange(view);
    setMobileMenuOpen(false);
    if (hashId) {
      setTimeout(() => {
        const el = document.getElementById(hashId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <header className="floating-nav-container">
      {/* Floating Compact Navigation Bar (B7) */}
      <div className="floating-nav-bar">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => onViewChange('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            background: 'none',
            border: 'none',
            padding: 0,
            textAlign: 'left',
            flexShrink: 0,
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.4)',
              flexShrink: 0,
            }}
          >
            <Film size={18} color="#000000" strokeWidth={2.4} />
          </div>
          <div>
            <div
              className="font-display"
              style={{
                fontSize: '1.25rem',
                letterSpacing: '-0.02em',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <span style={{ color: 'var(--foreground)' }}>Trio</span>
              <span style={{ color: 'var(--primary)', marginLeft: '3px' }}>Cinemas</span>
            </div>
            <div
              className="hide-mobile"
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--muted-foreground)',
                fontWeight: 500,
                marginTop: '1px',
                lineHeight: 1,
              }}
            >
              Architectural luxury movies
            </div>
          </div>
        </button>

        {/* Global Search Input (Desktop) */}
        <div
          className="hide-mobile"
          style={{
            flex: '1 1 240px',
            maxWidth: '380px',
            position: 'relative',
            margin: '0 0.5rem',
          }}
        >
          <Search
            size={15}
            color="var(--muted-foreground)"
            style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            aria-label="Search movies, cinemas, languages, or formats"
            placeholder="Search movies, Trio theaters, languages, IMAX..."
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              if (currentView !== 'home' && currentView !== 'movies') {
                onViewChange('home');
              }
            }}
            style={{
              width: '100%',
              padding: '6px 12px 6px 2.25rem',
              backgroundColor: '#1F1F1F',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              color: 'var(--foreground)',
              fontSize: 'var(--text-xs)',
              outline: 'none',
              transition: 'border-color 200ms ease, box-shadow 200ms ease',
            }}
          />
        </div>

        {/* Desktop Nav Links */}
        <nav className="hide-mobile" aria-label="Primary sections" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => goSection('home', 'movies')}
            className="btn btn-ghost"
            style={{
              color: currentView === 'home' ? 'var(--primary)' : 'var(--foreground)',
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
            }}
          >
            <Compass size={14} />
            Movies
          </button>

          <button
            type="button"
            onClick={() => onViewChange('cinemas')}
            className="btn btn-ghost"
            style={{
              color: currentView === 'cinemas' ? 'var(--primary)' : 'var(--muted-foreground)',
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
            }}
          >
            <Building2 size={14} />
            Theaters
          </button>

          <button
            type="button"
            onClick={() => goSection('home', 'membership')}
            className="btn btn-ghost"
            style={{
              color: 'var(--muted-foreground)',
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
            }}
          >
            <Crown size={14} color="var(--accent-brass-text)" />
            Trio Pass
          </button>

          <button
            type="button"
            onClick={() => goSection('home', 'offers')}
            className="btn btn-ghost"
            style={{
              color: 'var(--muted-foreground)',
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
            }}
          >
            <Tag size={14} color="var(--success)" />
            Offers
          </button>
        </nav>

        {/* Right Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
          {/* Quick Direct Portal Links for Staff & Pass Holders */}
          {isAuthenticated && (
            <>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onViewChange('admin')}
                  className="btn btn-ghost"
                  style={{
                    color: currentView === 'admin' ? '#facc15' : '#eab308',
                    background: currentView === 'admin' ? 'rgba(234, 179, 8, 0.2)' : 'rgba(234, 179, 8, 0.08)',
                    border: '1px solid rgba(234, 179, 8, 0.4)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    padding: '5px 10px',
                    fontWeight: 700,
                  }}
                >
                  <ShieldCheck size={13} />
                  Admin Console
                </button>
              )}

              {(isTheaterManager || isAdmin) && (
                <button
                  type="button"
                  onClick={() => onViewChange('theater-portal')}
                  className="btn btn-ghost"
                  style={{
                    color: currentView === 'theater-portal' ? '#fcd34d' : 'var(--accent-brass-text)',
                    background: currentView === 'theater-portal' ? 'rgba(216, 183, 142, 0.25)' : 'rgba(216, 183, 142, 0.08)',
                    border: '1px solid rgba(216, 183, 142, 0.4)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: 'var(--text-xs)',
                    padding: '5px 10px',
                    fontWeight: 700,
                  }}
                >
                  <Building2 size={13} />
                  Manager Portal
                </button>
              )}

              <button
                type="button"
                onClick={onOpenBookings}
                className="btn btn-ghost"
                style={{
                  color: 'var(--foreground)',
                  background: '#272727',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-full)',
                  fontSize: 'var(--text-xs)',
                  padding: '5px 10px',
                  fontWeight: 600,
                }}
              >
                <Ticket size={13} color="var(--primary)" />
                My Passes
              </button>
            </>
          )}

          {/* City Picker */}
          <button
            type="button"
            className="navbar-city-btn"
            onClick={onOpenCityModal}
            aria-label={`Selected City: ${selectedCity}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              background: '#272727',
              border: '1px solid var(--border)',
              color: 'var(--foreground)',
              fontWeight: 600,
              fontSize: 'var(--text-xs)',
              padding: '6px 10px',
              borderRadius: 'var(--radius-md)',
              whiteSpace: 'nowrap',
            }}
          >
            <MapPin size={13} color="var(--primary)" style={{ flexShrink: 0 }} />
            <span>{selectedCity}</span>
            <ChevronDown size={12} color="var(--muted-foreground)" style={{ flexShrink: 0 }} />
          </button>

          {/* Auth / Profile */}
          {isAuthenticated ? (
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <button
                type="button"
                id="user-profile-menu-btn"
                onClick={() => setUserDropdown((prev) => !prev)}
                aria-expanded={userDropdown}
                aria-label="Open account menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '4px 8px 4px 4px',
                  borderRadius: 'var(--radius-full)',
                  background: '#272727',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    flexShrink: 0,
                  }}
                >
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
                <span className="hide-mobile" style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--foreground)' }}>
                  {user?.fullName?.split(' ')[0]}
                </span>
                <ChevronDown size={12} color="var(--muted-foreground)" />
              </button>

              {userDropdown && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    background: '#181818',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius-lg)',
                    width: '240px',
                    boxShadow: 'var(--shadow-xl)',
                    padding: '0.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.2rem',
                    zIndex: 200,
                  }}
                >
                  <div style={{ padding: '0.5rem 0.6rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--foreground)' }}>{user?.fullName}</div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', wordBreak: 'break-all' }}>{user?.email}</div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ justifyContent: 'flex-start', width: '100%', padding: '6px 8px', fontSize: 'var(--text-xs)' }}
                    onClick={() => {
                      onOpenBookings();
                      setUserDropdown(false);
                    }}
                  >
                    <Ticket size={14} color="var(--primary)" />
                    Bookings and digital passes
                  </button>

                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ justifyContent: 'flex-start', width: '100%', padding: '6px 8px', fontSize: 'var(--text-xs)' }}
                    onClick={() => {
                      onViewChange('profile');
                      setUserDropdown(false);
                    }}
                  >
                    <User size={14} color="var(--info)" />
                    Account preferences
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ justifyContent: 'flex-start', width: '100%', padding: '6px 8px', color: 'var(--primary-text)', fontSize: 'var(--text-xs)' }}
                      onClick={() => {
                        onViewChange('admin');
                        setUserDropdown(false);
                      }}
                    >
                      <ShieldCheck size={14} />
                      Platform admin console
                    </button>
                  )}

                  {(isTheaterManager || isAdmin) && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ justifyContent: 'flex-start', width: '100%', padding: '6px 8px', color: 'var(--accent-brass-text)', fontSize: 'var(--text-xs)' }}
                      onClick={() => {
                        onViewChange('theater-portal');
                        setUserDropdown(false);
                      }}
                    >
                      <Building2 size={14} />
                      Theater manager portal
                    </button>
                  )}

                  {/* Quick Role Switcher */}
                  <div style={{ padding: '0.45rem 0.6rem', borderTop: '1px solid var(--border)', marginTop: '0.2rem' }}>
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: '0.35rem' }}>
                      Switch workspace
                    </div>
                    <div style={{ display: 'flex', gap: '0.3rem' }}>
                      {['CUSTOMER', 'THEATER_MANAGER', 'ADMIN'].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            quickSwitchRole(r);
                            setUserDropdown(false);
                            if (r === 'ADMIN') onViewChange('admin');
                            else if (r === 'THEATER_MANAGER') onViewChange('theater-portal');
                            else onViewChange('home');
                          }}
                          style={{
                            flex: 1,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '4px 6px',
                            borderRadius: 'var(--radius-sm)',
                            border: user?.role === r ? '1px solid var(--primary)' : '1px solid var(--border)',
                            background: user?.role === r ? 'var(--primary-light)' : '#272727',
                            color: user?.role === r ? 'var(--primary)' : 'var(--muted-foreground)',
                            cursor: 'pointer',
                          }}
                        >
                          {r === 'THEATER_MANAGER' ? 'Manager' : r === 'ADMIN' ? 'Admin' : 'Customer'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{
                      justifyContent: 'flex-start',
                      width: '100%',
                      padding: '6px 8px',
                      color: '#f87171',
                      borderTop: '1px solid var(--border)',
                      fontSize: 'var(--text-xs)',
                      marginTop: '0.15rem',
                    }}
                    onClick={() => {
                      logout();
                      setUserDropdown(false);
                      onViewChange('home');
                    }}
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              id="nav-signin-btn"
              onClick={() => onOpenAuth('login')}
              className="btn btn-primary"
              style={{ padding: '6px 12px', fontSize: 'var(--text-xs)', flexShrink: 0 }}
            >
              Sign in
            </button>
          )}

          {/* Mobile Hamburger Toggle (B7 Animated Transformation) */}
          <button
            type="button"
            className="show-mobile"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            style={{
              background: '#272727',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              width: '32px',
              height: '32px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--foreground)',
              flexShrink: 0,
              cursor: 'pointer',
              transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel (B7 Full height panel with high opacity and strong blur) */}
      {mobileMenuOpen && (
        <div
          className="show-mobile"
          style={{
            position: 'fixed',
            inset: 0,
            top: '80px',
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            padding: '1.5rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            zIndex: 99,
            overflowY: 'auto',
          }}
        >
          <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
            <Search
              size={15}
              color="var(--muted-foreground)"
              style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="text"
              placeholder="Search movies, theaters, formats..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                onViewChange('home');
              }}
              className="input-field"
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { label: 'Movies in theatres', icon: <Compass size={16} color="var(--primary)" />, action: () => goSection('home', 'movies') },
              { label: `Theaters in ${selectedCity}`, icon: <Building2 size={16} color="var(--info)" />, action: () => { onViewChange('cinemas'); setMobileMenuOpen(false); } },
              { label: 'Trio Pass subscriptions', icon: <Crown size={16} color="var(--accent-brass-text)" />, action: () => goSection('home', 'membership') },
              { label: 'Promotions and offers', icon: <Tag size={16} color="var(--success)" />, action: () => goSection('home', 'offers') },
              { label: 'Theater manager portal', icon: <Building2 size={16} color="var(--accent-brass-text)" />, action: () => { if (!isAuthenticated) quickSwitchRole('THEATER_MANAGER'); onViewChange('theater-portal'); setMobileMenuOpen(false); } },
              { label: 'Platform admin console', icon: <ShieldCheck size={16} color="var(--primary)" />, action: () => { if (!isAdmin) quickSwitchRole('ADMIN'); onViewChange('admin'); setMobileMenuOpen(false); } },
            ].map((item, idx) => (
              <button
                key={item.label}
                type="button"
                className="btn btn-secondary"
                onClick={item.action}
                style={{
                  justifyContent: 'flex-start',
                  padding: '12px 16px',
                  fontSize: 'var(--text-sm)',
                  borderRadius: 'var(--radius-lg)',
                  animation: `slideUp 300ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 60}ms both`,
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}

            {onReplayIntro && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onReplayIntro();
                  setMobileMenuOpen(false);
                }}
                style={{
                  justifyContent: 'flex-start',
                  padding: '12px 16px',
                  color: '#C6B6FF',
                  borderColor: 'rgba(124, 92, 255, 0.4)',
                  backgroundColor: '#181818',
                }}
              >
                <Sparkles size={16} color="#7C5CFF" />
                <span>Replay Studio Intro</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
