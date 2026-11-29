import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroBanner from './components/HeroBanner';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import SeatSelectionModal from './components/SeatSelectionModal';
import CheckoutModal from './components/CheckoutModal';
import DigitalTicketModal from './components/DigitalTicketModal';
import CitySelectorModal from './components/CitySelectorModal';
import AuthModal from './components/AuthModal';
import MyBookingsModal from './components/MyBookingsModal';
import AdminPortal from './components/AdminPortal';
import TheaterManagerPortal from './components/TheaterManagerPortal';
import TrioIntro from './components/ui/trio-intro';
import TaglineReveal from './components/ui/TaglineReveal';
import { movieApi, showApi } from './services/api';
import { useAuth } from './context/AuthContext';
import {
  MOVIES_CATALOG,
  FLAGSHIP_THEATERS,
  MEMBERSHIP_PLANS,
  TESTIMONIALS,
  FALLBACK_POSTER,
} from './data/catalog';
import {
  Film,
  Sparkles,
  Tv,
  Volume2,
  Armchair,
  CheckCircle2,
  MapPin,
  ChevronRight,
  Crown,
  Star,
  Copy,
  Check,
  User,
  Ticket,
  Building2,
  RotateCcw,
} from 'lucide-react';

export default function App() {
  const { user, isAuthenticated, updateProfile } = useAuth();

  const getInitialView = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (['admin', 'theater-portal', 'cinemas', 'profile', 'home'].includes(hash)) {
        return hash;
      }
    }
    return 'home';
  };

  const [currentView, setCurrentView] = useState(getInitialView);
  const [selectedCity, setSelectedCity] = useState(() => localStorage.getItem('trio_city') || 'Hyderabad');
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Trio Cinemas Splash Intro configuration
  const [alwaysShowIntro] = useState(false);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false;
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('intro') === 'true') return true;
    if (alwaysShowIntro) return true;
    const sessionSeen = sessionStorage.getItem('trio_intro_seen');
    if (!sessionSeen) return true;
    const localSeen = localStorage.getItem('trio_intro_seen');
    return !localSeen;
  });

  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [movieTab, setMovieTab] = useState('NOW_SHOWING');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlanId, setSelectedPlanId] = useState('gold');
  const [copiedOffer, setCopiedOffer] = useState(null);

  const [movies, setMovies] = useState(MOVIES_CATALOG);
  const [cinemas, setCinemas] = useState(FLAGSHIP_THEATERS);
  const [loading, setLoading] = useState(true);

  const [modalMovie, setModalMovie] = useState(null);
  const [modalShow, setModalShow] = useState(null);
  const [modalShowMovie, setModalShowMovie] = useState(null);
  const [holdData, setHoldData] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [bookingsModalOpen, setBookingsModalOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(0);

  // Profile form state
  const [profileName, setProfileName] = useState(user?.fullName || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileName(user?.fullName || '');
    setProfilePhone(user?.phone || '');
  }, [user]);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (['admin', 'theater-portal', 'cinemas', 'profile', 'home'].includes(hash)) {
        setCurrentView(hash);
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // B7 Scroll reveal trigger with IntersectionObserver
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (!revealElements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    revealElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentView, movies]);

  const handleViewChange = (view) => {
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      window.location.hash = view;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([movieApi.getMovies(), showApi.getCinemas({ city: selectedCity })])
      .then(([moviesRes, cinemasRes]) => {
        const backendMovies = Array.isArray(moviesRes.data) ? moviesRes.data : [];
        const combinedMovies = backendMovies.length
          ? [
              ...backendMovies,
              ...MOVIES_CATALOG.filter((cm) => !backendMovies.some((bm) => bm.id === cm.id || bm.title.toLowerCase() === cm.title.toLowerCase())),
            ]
          : MOVIES_CATALOG;
        setMovies(combinedMovies);

        const backendCinemas = Array.isArray(cinemasRes.data) ? cinemasRes.data : [];
        const combinedCinemas = backendCinemas.length
          ? [
              ...backendCinemas,
              ...FLAGSHIP_THEATERS.filter((ct) => !backendCinemas.some((bt) => bt.id === ct.id || bt.name.toLowerCase() === ct.name.toLowerCase())),
            ]
          : FLAGSHIP_THEATERS;
        setCinemas(combinedCinemas);
      })
      .catch(() => {
        setMovies(MOVIES_CATALOG);
        setCinemas(FLAGSHIP_THEATERS);
      })
      .finally(() => setLoading(false));
  }, [selectedCity]);

  const handleCityChange = (newCity) => {
    setSelectedCity(newCity);
    localStorage.setItem('trio_city', newCity);
  };

  const languages = ['All', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'English'];
  const genres = ['All', 'Action', 'Sci-Fi', 'Drama', 'Horror', 'Comedy', 'Thriller', 'Mythology'];

  const filteredMovies = movies.filter((m) => {
    const matchesTab = m.status === movieTab;
    const matchesLanguage =
      selectedLanguage === 'All' || m.language?.toLowerCase() === selectedLanguage.toLowerCase();
    const matchesGenre =
      selectedGenre === 'All' || m.genre?.toLowerCase().includes(selectedGenre.toLowerCase());
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.title?.toLowerCase().includes(q) ||
      m.genre?.toLowerCase().includes(q) ||
      m.language?.toLowerCase().includes(q);
    return matchesTab && matchesLanguage && matchesGenre && matchesSearch;
  });

  const featuredMovies = movies.filter((m) => m.status === 'NOW_SHOWING').slice(0, 4);

  const handleSelectShow = (show, movie) => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, mode: 'login' });
      return;
    }
    setModalShow(show);
    setModalShowMovie(movie);
    setModalMovie(null);
  };

  const handleHoldSuccess = ({ holdData: hold, selectedSeats, show, movie }) => {
    setHoldData({ holdData: hold, selectedSeats, show, movie });
    setModalShow(null);
  };

  const handleBookingSuccess = (bookingResponse) => {
    setHoldData(null);
    setConfirmedBooking(bookingResponse);
  };

  const copyCode = (code) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // ignore clipboard errors
    }
    setCopiedOffer(code);
    setTimeout(() => setCopiedOffer(null), 2000);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({ fullName: profileName, phone: profilePhone, preferredCity: selectedCity });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--background)' }}>
      {/* B10 Keyboard Accessibility: Skip to Content */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {showIntro && (
        <TrioIntro
          onComplete={() => setShowIntro(false)}
          alwaysShowIntro={alwaysShowIntro}
        />
      )}

      {/* B7 Floating Navigation */}
      <Navbar
        currentView={currentView}
        onViewChange={handleViewChange}
        selectedCity={selectedCity}
        onOpenCityModal={() => setCityModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onOpenBookings={() => setBookingsModalOpen(true)}
        onReplayIntro={() => setShowIntro(true)}
      />

      {currentView === 'admin' ? (
        <AdminPortal onBack={() => handleViewChange('home')} />
      ) : currentView === 'theater-portal' ? (
        <TheaterManagerPortal onBack={() => handleViewChange('home')} />
      ) : currentView === 'cinemas' ? (
        /* CUSTOMER PAGE: THEATER LOCATIONS */
        <main id="main-content" style={{ flex: 1, padding: '2.5rem 0' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
              <div>
                <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Trio Multiplex Network
                </span>
                <h1 className="heading-3" style={{ marginTop: '0.2rem' }}>
                  Flagship theater locations
                </h1>
                <p className="body-4" style={{ color: 'var(--muted-foreground)' }}>
                  Discover flagship Trio Cinemas properties across Hyderabad, Vijayawada, Guntur, Visakhapatnam, Bengaluru, and Mumbai.
                </p>
              </div>
              <button type="button" onClick={() => setCityModalOpen(true)} className="btn btn-secondary">
                <MapPin size={15} color="var(--primary)" /> Active city: {selectedCity}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              {FLAGSHIP_THEATERS.map((theater) => (
                <article
                  key={theater.id}
                  className="surface-card"
                  style={{
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    borderColor: theater.city === selectedCity ? 'var(--primary-border)' : 'var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <div>
                      <span className="badge badge-primary">{theater.city}</span>
                      <h2 className="title-2" style={{ marginTop: '0.5rem' }}>{theater.name}</h2>
                      <div className="caption-2" style={{ color: 'var(--muted-foreground)' }}>{theater.brandAlias}</div>
                    </div>
                    <span className="badge badge-green">{theater.screensCount} screens</span>
                  </div>

                  <p className="body-5" style={{ color: 'var(--muted-foreground)', lineHeight: 1.5 }}>{theater.address}</p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {theater.formats.map((fmt) => (
                      <span
                        key={fmt}
                        style={{
                          fontSize: 'var(--text-xs)',
                          padding: '4px 8px',
                          borderRadius: 'var(--radius-sm)',
                          background: '#1F1F1F',
                          border: '1px solid var(--border)',
                          color: 'var(--foreground)',
                          fontWeight: 600,
                        }}
                      >
                        {fmt}
                      </span>
                    ))}
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="caption-2" style={{ color: 'var(--muted-foreground)' }}>
                      {theater.totalSeats.toLocaleString('en-IN')} total seats
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        handleCityChange(theater.city);
                        setModalMovie(movies[0]);
                      }}
                      className="btn btn-primary"
                    >
                      View showtimes
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </main>
      ) : currentView === 'profile' ? (
        /* CUSTOMER PAGE: PROFILE & MEMBERSHIP */
        <main id="main-content" style={{ flex: 1, padding: '2.5rem 0' }}>
          <div className="container" style={{ maxWidth: '860px' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Customer Account
              </span>
              <h1 className="heading-3" style={{ marginTop: '0.2rem' }}>
                Profile and membership
              </h1>
            </div>

            {!isAuthenticated ? (
              <div className="surface-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
                <User size={36} color="var(--primary)" style={{ margin: '0 auto 0.75rem' }} />
                <h2 className="title-1" style={{ marginBottom: '0.4rem' }}>Sign in to manage your profile</h2>
                <p className="body-4" style={{ color: 'var(--muted-foreground)', marginBottom: '1.25rem' }}>
                  Access your digital passes, saved city preferences, and Trio Pass membership benefits.
                </p>
                <button type="button" onClick={() => setAuthModal({ open: true, mode: 'login' })} className="btn btn-primary">
                  Sign in or demo login
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
                <form onSubmit={handleSaveProfile} className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <h2 className="title-2">Personal details</h2>
                  <div>
                    <label style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Full name</label>
                    <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="input-field" />
                  </div>
                  <div>
                    <label style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Email address</label>
                    <input type="email" disabled value={user?.email || ''} className="input-field" style={{ opacity: 0.7 }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 'var(--text-xs)', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Mobile number</label>
                    <input type="tel" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} className="input-field" />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn btn-primary">Save preferences</button>
                    {profileSaved && <span style={{ color: 'var(--success)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>✓ Profile updated</span>}
                  </div>
                </form>

                <div className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 className="title-2">Membership and passes</h2>
                    <span className="badge badge-gold">
                      <Crown size={12} /> {user?.membershipPlan || 'Trio Gold Premiere'}
                    </span>
                  </div>
                  <p className="body-4" style={{ color: 'var(--muted-foreground)', lineHeight: 1.55 }}>
                    Preferred city: <strong style={{ color: 'var(--foreground)' }}>{selectedCity}</strong> • Role:{' '}
                    <strong style={{ color: 'var(--foreground)' }}>{user?.role}</strong>
                  </p>
                  <button type="button" onClick={() => setBookingsModalOpen(true)} className="btn btn-secondary" style={{ marginTop: 'auto' }}>
                    <Ticket size={15} color="var(--primary)" /> Open booking history and digital passes
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      ) : (
        /* COMMERCIAL LANDING PAGE (Part A Structure & Part B Visuals) */
        <main id="main-content" style={{ flex: 1 }}>
          {/* 1. ABOVE THE FOLD: HERO SECTION (A2 & B5) */}
          {searchQuery === '' && (
            <HeroBanner
              featuredMovies={featuredMovies}
              onSelectMovie={(m) => setModalMovie(m)}
              onBookMovie={(m) => setModalMovie(m)}
            />
          )}

          {/* 2. LANGUAGE DISCOVERY STRIP */}
          <section style={{ backgroundColor: '#181818', borderBottom: '1px solid var(--border)', padding: '0.85rem 0' }}>
            <div className="container">
              <div className="no-scrollbar" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', overflowX: 'auto' }}>
                <span className="caption-3" style={{ color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap', marginRight: '0.35rem' }}>
                  Languages:
                </span>
                {languages.map((lang) => {
                  const active = selectedLanguage === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLanguage(lang)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-full)',
                        border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                        backgroundColor: active ? 'var(--primary-light)' : '#1F1F1F',
                        color: active ? 'var(--primary-text)' : 'var(--foreground)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        cursor: 'pointer',
                        transition: 'border-color 200ms ease, background-color 200ms ease',
                      }}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. NOW SHOWING & COMING SOON CATALOG */}
          <section className="scroll-reveal" style={{ padding: '3.5rem 0' }} id="movies">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setMovieTab('NOW_SHOWING')}
                    className="heading-4"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: movieTab === 'NOW_SHOWING' ? 'var(--primary)' : 'var(--muted-foreground)',
                      paddingBottom: '0.55rem',
                      borderBottom: movieTab === 'NOW_SHOWING' ? '2px solid var(--primary)' : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  >
                    Now showing in {selectedCity}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMovieTab('COMING_SOON')}
                    className="heading-4"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: movieTab === 'COMING_SOON' ? 'var(--primary)' : 'var(--muted-foreground)',
                      paddingBottom: '0.55rem',
                      borderBottom: movieTab === 'COMING_SOON' ? '2px solid var(--primary)' : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  >
                    Coming soon and advance booking
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {genres.slice(0, 6).map((genre) => {
                    const active = selectedGenre === genre;
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => setSelectedGenre(genre)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 'var(--text-xs)',
                          fontWeight: 600,
                          border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                          backgroundColor: active ? 'var(--primary-light)' : '#181818',
                          color: active ? 'var(--primary-text)' : 'var(--muted-foreground)',
                          cursor: 'pointer',
                        }}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {loading ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted-foreground)' }}>
                  Loading Trio Cinemas showtimes...
                </div>
              ) : filteredMovies.length === 0 ? (
                <div className="surface-card" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
                  <Film size={36} color="var(--muted-foreground)" style={{ margin: '0 auto 0.75rem' }} />
                  <h3 className="heading-5">No matching releases</h3>
                  <p className="body-4" style={{ color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>
                    Clear your search or switch language and genre filters to browse all titles.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))', gap: '1.25rem' }}>
                  {filteredMovies.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      onSelect={(m) => setModalMovie(m)}
                      onBook={(m) => setModalMovie(m)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 4. MID PAGE ARGUMENT: CURATED FORMATS & OUTCOME DRIVEN BENEFITS (A2 & B8) */}
          <section className="scroll-reveal" style={{ backgroundColor: '#181818', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3.5rem 0' }}>
            <div className="container">
              <div style={{ marginBottom: '2rem' }}>
                <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Curated Formats and Standards
                </span>
                <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                  The Trio cinematic experience
                </h2>
                <p className="body-4" style={{ color: 'var(--muted-foreground)' }}>
                  Experience movies with calibrated IMAX laser projection, 64 channel Dolby Atmos spatial sound, and atomic row level locks.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
                {[
                  { icon: <Tv size={22} />, bg: 'var(--primary-light)', color: 'var(--primary)', title: 'IMAX with Laser 4K', desc: 'Dual engine laser projection delivering unmatched dynamic contrast on giant curved screens.' },
                  { icon: <Volume2 size={22} />, bg: 'var(--success-bg)', color: 'var(--success)', title: 'Dolby Atmos 64 Channel', desc: '360 degree overhead spatial acoustics calibrated for blockbuster soundtrack clarity.' },
                  { icon: <Armchair size={22} />, bg: 'var(--accent-gold-bg)', color: 'var(--accent-brass-text)', title: 'VIP Recliner Loungers', desc: 'Motorized leather recliners with in seat dining service and personal call buttons.' },
                  { icon: <Sparkles size={22} />, bg: 'var(--info-bg)', color: 'var(--info)', title: 'Atomic Seat Lock', desc: 'PostgreSQL row level locking holds your selected seats for 8 minutes during checkout.' },
                ].map((f) => (
                  <div key={f.title} className="surface-card" style={{ padding: '1.35rem', backgroundColor: '#1F1F1F' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', backgroundColor: f.bg, color: f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.9rem' }}>
                      {f.icon}
                    </div>
                    <h3 className="title-2" style={{ marginBottom: '0.3rem' }}>{f.title}</h3>
                    <p className="body-6" style={{ color: 'var(--muted-foreground)', lineHeight: 1.5 }}>{f.desc}</p>
                  </div>
                ))}
              </div>

              {/* Featured Spotlight Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                {featuredMovies.slice(0, 3).map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setModalMovie(m)}
                    className="surface-card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.85rem',
                      backgroundColor: '#1F1F1F',
                      cursor: 'pointer',
                    }}
                  >
                    <img
                      src={m.posterUrl || FALLBACK_POSTER}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_POSTER;
                      }}
                      style={{ width: '60px', height: '86px', objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0 }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <span className="badge badge-gold" style={{ marginBottom: '0.35rem' }}>{m.audienceRating}</span>
                      <div className="title-3" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</div>
                      <div className="caption-2" style={{ color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                        {m.language} • {m.formats?.slice(0, 2).join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 5. MANDATORY B11 TAGLINE REVEAL SECTION */}
          <TaglineReveal
            line1="Architectural luxury meets atomic concurrency"
            line2="Every premier seat reserved with zero double booking"
            subtext="Trio Cinemas redefines the modern multiplex experience across 8 flagship locations with calibrated Christie 4K laser projection, 64 channel Dolby Atmos spatial sound, and instant row level locks."
          />

          {/* 6. FLAGSHIP THEATER LOCATIONS */}
          <section className="scroll-reveal" style={{ padding: '3.5rem 0' }} id="theaters">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                <div>
                  <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Multi Theater Network
                  </span>
                  <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                    Flagship theater locations
                  </h2>
                </div>
                <button type="button" onClick={() => handleViewChange('cinemas')} className="btn btn-secondary">
                  <Building2 size={15} color="var(--primary)" /> Explore all {FLAGSHIP_THEATERS.length} hubs
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                {FLAGSHIP_THEATERS.slice(0, 4).map((t) => (
                  <div key={t.id} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-primary">{t.city}</span>
                      <span className="caption-3" style={{ color: 'var(--success)' }}>{t.screensCount} screens</span>
                    </div>
                    <h3 className="title-2">{t.name}</h3>
                    <p className="body-6" style={{ color: 'var(--muted-foreground)', lineHeight: 1.45 }}>{t.address}</p>
                    <div style={{ marginTop: 'auto', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="caption-2" style={{ color: 'var(--muted-foreground)' }}>{t.formats[0]}</span>
                      <button
                        type="button"
                        onClick={() => {
                          handleCityChange(t.city);
                          setModalMovie(movies[0]);
                        }}
                        className="btn btn-outline-primary"
                        style={{ padding: '6px 12px', fontSize: 'var(--text-xs)' }}
                      >
                        Book here
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 7. TRIO PASS MEMBERSHIP PLANS */}
          <section className="scroll-reveal" style={{ backgroundColor: '#181818', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3.5rem 0' }} id="membership">
            <div className="container">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
                <div>
                  <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                    Trio Pass Subscriptions
                  </span>
                  <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                    Cinema membership plans
                  </h2>
                </div>

                <div style={{ display: 'inline-flex', padding: '4px', background: '#000000', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  {['monthly', 'annual'].map((cycle) => (
                    <button
                      key={cycle}
                      type="button"
                      onClick={() => setBillingCycle(cycle)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        background: billingCycle === cycle ? 'var(--primary)' : 'transparent',
                        color: billingCycle === cycle ? '#000000' : 'var(--muted-foreground)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                      }}
                    >
                      {cycle === 'annual' ? 'Annual (save 20%)' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
                {MEMBERSHIP_PLANS.map((plan) => {
                  const isActive = selectedPlanId === plan.id;
                  const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice;
                  return (
                    <div
                      key={plan.id}
                      className="surface-card"
                      style={{
                        padding: '1.5rem',
                        backgroundColor: '#1F1F1F',
                        border: plan.highlighted ? '1px solid var(--primary)' : '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.9rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className={`badge ${plan.highlighted ? 'badge-primary' : 'badge-gold'}`}>{plan.badge}</span>
                        {isActive && <span className="badge badge-green">Selected</span>}
                      </div>

                      <div>
                        <h3 className="title-1">{plan.name}</h3>
                        <div style={{ marginTop: '0.45rem', display: 'flex', alignItems: 'baseline', gap: '0.3rem' }}>
                          <span className="font-mono" style={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}>₹{price}</span>
                          <span className="caption-2" style={{ color: 'var(--muted-foreground)' }}>/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                        </div>
                        <p className="body-6" style={{ color: 'var(--muted-foreground)', marginTop: '0.4rem' }}>{plan.description}</p>
                      </div>

                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-xs)' }}>
                        {plan.features.map((feat) => (
                          <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                            <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink: 0 }} />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          if (!isAuthenticated) setAuthModal({ open: true, mode: 'register' });
                        }}
                        className={`btn ${plan.highlighted ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ marginTop: 'auto', width: '100%' }}
                      >
                        <Crown size={15} /> {isActive ? 'Current selection' : `Choose ${plan.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 8. BANK & CARD OFFERS */}
          <section className="scroll-reveal" style={{ padding: '3.5rem 0' }} id="offers">
            <div className="container">
              <div style={{ marginBottom: '1.75rem' }}>
                <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Save on every ticket
                </span>
                <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                  Exclusive bank and card offers
                </h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
                {[
                  { badge: 'FESTIVE SPECIAL', badgeCls: 'badge-primary', valid: 'Valid till 31 Dec', title: 'Flat 20% discount with code TRIO20', desc: 'Get instant 20% savings across IMAX, 4DX, and Dolby Atmos shows in all cities.', code: 'TRIO20' },
                  { badge: 'ICICI BANK', badgeCls: 'badge-green', valid: 'Every weekend', title: 'Buy 1 get 1 on ICICI Sapphiro', desc: 'Complimentary second ticket up to ₹500 on ICICI Coral, Rubyx, and Sapphiro cards.', code: 'ICICIBOGO' },
                  { badge: 'RUPAY SELECT', badgeCls: 'badge-gold', valid: 'National offer', title: '₹250 flat rebate on RuPay', desc: 'Exclusive savings on VIP recliner loungers across Hyderabad, Vijayawada, and Guntur.', code: 'RUPAY250' },
                ].map((offer) => (
                  <div key={offer.code} className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`badge ${offer.badgeCls}`}>{offer.badge}</span>
                      <span className="caption-2" style={{ color: 'var(--muted-foreground)' }}>{offer.valid}</span>
                    </div>
                    <h3 className="title-2">{offer.title}</h3>
                    <p className="body-6" style={{ color: 'var(--muted-foreground)', lineHeight: 1.5 }}>{offer.desc}</p>
                    <div style={{ marginTop: 'auto', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="font-mono" style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--primary-text)' }}>
                        {offer.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyCode(offer.code)}
                        className="btn btn-secondary"
                        style={{ padding: '6px 10px', fontSize: 'var(--text-xs)' }}
                      >
                        {copiedOffer === offer.code ? <Check size={13} color="var(--success)" /> : <Copy size={13} />}
                        {copiedOffer === offer.code ? 'Copied' : 'Copy code'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 9. TESTIMONIALS (SOCIAL PROOF) */}
          <section className="scroll-reveal" style={{ backgroundColor: '#181818', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3.5rem 0' }} id="testimonials">
            <div className="container">
              <div style={{ marginBottom: '2rem' }}>
                <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Audience Stories
                </span>
                <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                  Trusted by moviegoers
                </h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
                {TESTIMONIALS.map((item) => (
                  <blockquote key={item.id} className="surface-card" style={{ padding: '1.35rem', backgroundColor: '#1F1F1F', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} size={14} fill="var(--accent-brass)" color="var(--accent-brass)" />
                      ))}
                    </div>
                    <p className="body-5" style={{ color: '#d4d4d8', lineHeight: 1.6 }}>“{item.quote}”</p>
                    <footer style={{ marginTop: 'auto', fontSize: 'var(--text-xs)' }}>
                      <div style={{ fontWeight: 600, color: 'var(--foreground)' }}>{item.name}</div>
                      <div style={{ color: 'var(--muted-foreground)' }}>{item.theater} • {item.city}</div>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* 10. RISK REVERSAL GUARANTEE (A2 & A4 Requirement) */}
          <section className="scroll-reveal" style={{ padding: '3.5rem 0' }}>
            <div className="container">
              <div
                className="surface-card"
                style={{
                  padding: '2rem 2.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                  backgroundColor: '#181818',
                  border: '1px solid var(--primary-border)',
                }}
              >
                <div style={{ maxWidth: '640px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <RotateCcw size={18} color="var(--primary)" />
                    <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                      Risk Free Booking Guarantee
                    </span>
                  </div>
                  <h3 className="heading-5" style={{ marginBottom: '0.35rem' }}>
                    100% refund guarantee up to 2 hours before showtime
                  </h3>
                  <p className="body-4" style={{ color: 'var(--muted-foreground)' }}>
                    Plans change. Cancel your booking directly from your account with a single click. Seats are automatically released and funds are returned immediately to your original payment source.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const moviesSection = document.getElementById('movies');
                    if (moviesSection) moviesSection.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn btn-primary button-md"
                >
                  <Ticket size={16} />
                  Reserve with confidence
                </button>
              </div>
            </div>
          </section>

          {/* 11. FAQ (OBJECTION HANDLING - 8 QUESTIONS - A2 & A4) */}
          <section className="scroll-reveal" style={{ backgroundColor: '#181818', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3.5rem 0' }} id="faq">
            <div className="container" style={{ maxWidth: '880px' }}>
              <div style={{ marginBottom: '2rem' }}>
                <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  Customer Help Desk
                </span>
                <h2 className="heading-3" style={{ marginTop: '0.2rem' }}>
                  Frequently asked questions
                </h2>
                <p className="body-4" style={{ color: 'var(--muted-foreground)' }}>
                  Clear answers about seat reservations, contactless digital passes, and refund policies.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  {
                    q: 'How does the digital QR ticket pass work at Trio Cinemas?',
                    a: 'Immediately after payment confirmation, your digital pass generates a scannable QR ticket. Present it at the auditorium turnstile scanner for fast contactless entry without visiting the box office counter.',
                  },
                  {
                    q: 'How does Trio Cinemas prevent double booking during peak sales?',
                    a: 'Our booking engine locks your selected seats in PostgreSQL using atomic row level locks (SELECT FOR UPDATE) with an 8 minute hold token. This guarantees that no other customer can book your seats while you enter payment details.',
                  },
                  {
                    q: 'Can I cancel my tickets and receive a complete refund?',
                    a: 'Yes. Confirmed tickets can be cancelled directly from your booking history up to 2 hours prior to showtime. Your seats are instantly released to live inventory and your payment is refunded to your original payment method.',
                  },
                  {
                    q: 'Which cities and formats are currently available?',
                    a: 'Trio Cinemas operates flagship multiplexes in Hyderabad, Vijayawada, Guntur, Visakhapatnam, Bengaluru, Mumbai, Chennai, and Delhi NCR with IMAX 4K Laser, Dolby Atmos 64 channel audio, and motorized VIP Recliners.',
                  },
                  {
                    q: 'Can I order food and beverages directly to my seat?',
                    a: 'Yes. In VIP Recliner auditoriums, in seat dining allows you to browse gourmet snacks and beverages and order directly to your seat row with no interruption to the film.',
                  },
                  {
                    q: 'What is the ticket policy for children?',
                    a: 'Children aged 3 years and above require an individual seat reservation. Please verify film age certification (UA 13+, UA 16+, or A) prior to completing checkout.',
                  },
                  {
                    q: 'Can I combine Trio Pass discounts with bank promotions?',
                    a: 'Trio Pass members receive standard waived convenience fees on all bookings, which stack on top of promotional bank discount codes like TRIO20 or RUPAY250.',
                  },
                  {
                    q: 'How early should I arrive before the scheduled showtime?',
                    a: 'We recommend arriving 15 minutes before the show to clear the digital scanner turnstiles and comfortably find your auditorium row before the previews conclude.',
                  },
                ].map((faq, idx) => {
                  const isOpen = expandedFaq === idx;
                  return (
                    <div key={idx} className="surface-card" style={{ overflow: 'hidden', backgroundColor: '#1F1F1F' }}>
                      <button
                        type="button"
                        onClick={() => setExpandedFaq(isOpen ? -1 : idx)}
                        style={{
                          width: '100%',
                          padding: '1.1rem 1.25rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1rem',
                          backgroundColor: isOpen ? '#272727' : '#1F1F1F',
                          border: 'none',
                          textAlign: 'left',
                          fontWeight: 600,
                          fontSize: 'var(--text-sm)',
                          color: 'var(--foreground)',
                          cursor: 'pointer',
                        }}
                      >
                        <span>{faq.q}</span>
                        <ChevronRight
                          size={16}
                          color="var(--muted-foreground)"
                          style={{
                            transform: isOpen ? 'rotate(90deg)' : 'none',
                            transition: 'transform 200ms ease',
                            flexShrink: 0,
                          }}
                        />
                      </button>
                      {isOpen && (
                        <div className="body-4" style={{ padding: '1rem 1.25rem', backgroundColor: '#181818', color: 'var(--muted-foreground)', lineHeight: 1.6, borderTop: '1px solid var(--border)' }}>
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 12. FINAL CALL TO ACTION (A2 & A6 - IDENTICAL TO TOP CTA) */}
          <section className="scroll-reveal" style={{ padding: '4rem 0' }}>
            <div className="container" style={{ maxWidth: '720px', textAlign: 'center' }}>
              <span className="caption-3" style={{ color: 'var(--primary)', letterSpacing: '0.12em', textTransform: 'uppercase', display: 'inline-block', marginBottom: '0.85rem' }}>
                Reserve your auditorium experience
              </span>
              <h2 className="heading-3 hero-heading-gradient" style={{ margin: '0 auto 0.75rem' }}>
                Book seats for today's blockbuster releases
              </h2>
              <p className="body-4" style={{ color: 'var(--muted-foreground)', maxWidth: '540px', margin: '0 auto 1.75rem' }}>
                Choose your multiplex city, select your favourite recliners on the live seat map, and enjoy the show with zero double booking.
              </p>
              <button
                type="button"
                onClick={() => {
                  const moviesEl = document.getElementById('movies');
                  if (moviesEl) moviesEl.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn btn-primary button-lg"
                style={{ padding: '12px 24px' }}
              >
                <Ticket size={18} />
                Book Seats Now
              </button>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <Footer
        onSelectCity={handleCityChange}
        onNavigate={handleViewChange}
        onReplayIntro={() => setShowIntro(true)}
      />

      {/* Modals */}
      {cityModalOpen && (
        <CitySelectorModal
          currentCity={selectedCity}
          onSelectCity={handleCityChange}
          onClose={() => setCityModalOpen(false)}
        />
      )}

      {modalMovie && (
        <MovieDetailsModal
          movie={modalMovie}
          selectedCity={selectedCity}
          onClose={() => setModalMovie(null)}
          onSelectShow={handleSelectShow}
        />
      )}

      {modalShow && modalShowMovie && (
        <SeatSelectionModal
          show={modalShow}
          movie={modalShowMovie}
          onClose={() => setModalShow(null)}
          onHoldSuccess={handleHoldSuccess}
        />
      )}

      {holdData && (
        <CheckoutModal
          holdData={holdData.holdData}
          selectedSeats={holdData.selectedSeats}
          show={holdData.show}
          movie={holdData.movie}
          onClose={() => setHoldData(null)}
          onBookingSuccess={handleBookingSuccess}
        />
      )}

      {confirmedBooking && (
        <DigitalTicketModal
          booking={confirmedBooking}
          onClose={() => setConfirmedBooking(null)}
          onOpenMyBookings={() => setBookingsModalOpen(true)}
        />
      )}

      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          onClose={() => setAuthModal({ open: false, mode: 'login' })}
          onNavigate={handleViewChange}
        />
      )}

      {bookingsModalOpen && (
        <MyBookingsModal
          onClose={() => setBookingsModalOpen(false)}
          onViewTicket={(bkg) => setConfirmedBooking(bkg)}
        />
      )}
    </div>
  );
}
