import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Film,
  Tv,
  Armchair,
  Calendar,
  FileSpreadsheet,
  IndianRupee,
  Building2,
  RefreshCw,
  ArrowLeft,
  Plus,
  Download,
  CheckCircle2,
  Crown,
  Grid3X3,
  Edit3,
  Trash2,
  TrendingUp,
  Users,
  Clock,
  MapPin,
  BarChart3,
  Activity,
} from 'lucide-react';
import { showApi, bookingApi, movieApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnalyticsDashboard from './AnalyticsCharts';
import ScreenLayoutDesigner from './ScreenLayoutDesigner';
import ScreenHeatMapView from './ScreenHeatMapView';
import { MOVIES_CATALOG, FLAGSHIP_THEATERS } from '../data/catalog';
import { getScreenLayout, layoutToDatabaseSeats } from '../data/screenLayoutStore';

const MANAGER_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'screens', label: 'Screen Management', icon: Tv },
  { id: 'layout-designer', label: 'Screen Layout Designer', icon: Grid3X3 },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'seats', label: 'Seat Pricing', icon: Armchair },
  { id: 'shows', label: 'Shows', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'revenue', label: 'Analytics & Heat Map', icon: IndianRupee },
];

export default function TheaterManagerPortal({ onBack }) {
  const { user, isAdmin } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');

  // Resolve theater ID from user, or fallback to stored manager profile
  const getInitialTheaterId = () => {
    if (user?.assignedCinemaId) return Number(user.assignedCinemaId);
    if (user?.theaterId) return Number(user.theaterId);
    try {
      const customManagers = JSON.parse(localStorage.getItem('trio_custom_managers') || '[]');
      const matched = customManagers.find((m) => m.email?.toLowerCase() === user?.email?.toLowerCase());
      if (matched?.assignedCinemaId || matched?.theaterId) return Number(matched.assignedCinemaId || matched.theaterId);
    } catch {}
    return 1;
  };

  const [selectedCinemaId, setSelectedCinemaId] = useState(getInitialTheaterId);

  const [cinema, setCinema] = useState(null);
  const [screens, setScreens] = useState([]);
  const [designerScreenId, setDesignerScreenId] = useState(null);
  const [editingScreenId, setEditingScreenId] = useState(null);
  const [shows, setShows] = useState([]);
  const [assignedMovieIds, setAssignedMovieIds] = useState([]);
  const [moviesList, setMoviesList] = useState(MOVIES_CATALOG);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [allTheaters, setAllTheaters] = useState([]);

  const [pricing, setPricing] = useState({
    recliner: 450,
    prime: 295,
    classic: 175,
  });

  const [screenForm, setScreenForm] = useState({
    name: '',
    screenType: 'DOLBY_ATMOS',
    totalSeats: 40,
  });

  const [newShow, setNewShow] = useState({
    movieId: '',
    screenId: '',
    startTime: '',
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Sync selectedCinemaId when user changes
  useEffect(() => {
    const tid = getInitialTheaterId();
    if (tid && tid !== selectedCinemaId) {
      setSelectedCinemaId(tid);
    }
  }, [user?.assignedCinemaId, user?.theaterId, user?.email]);

  const loadManagerData = () => {
    setLoading(true);

    if (!selectedCinemaId) {
      setCinema(null);
      setScreens([]);
      setShows([]);
      setBookings([]);
      setAssignedMovieIds([]);
      setLoading(false);
      return;
    }

    const cinemaPromise = showApi.getCinemaById(selectedCinemaId)
      .then(res => res.data)
      .catch(() => null);

    const screensPromise = showApi.getCinemaScreens(selectedCinemaId)
      .then(res => (Array.isArray(res.data) ? res.data : []))
      .catch(() => []);

    const showsPromise = showApi.getShows({ cinemaId: selectedCinemaId })
      .then(res => (Array.isArray(res.data) ? res.data : []))
      .catch(() => []);

    const bookingsPromise = bookingApi.getAllBookings()
      .then(res => {
        const all = Array.isArray(res.data) ? res.data : [];
        return all.filter(b =>
          !b.theaterId || Number(b.theaterId) === Number(selectedCinemaId)
        );
      })
      .catch(() => []);

    const moviesPromise = movieApi.getMovies()
      .then(res => (Array.isArray(res.data) && res.data.length > 0 ? res.data : []))
      .catch(() => []);

    const theatersPromise = isAdmin
      ? showApi.getCinemas().then(r => (Array.isArray(r.data) ? r.data : [])).catch(() => [])
      : Promise.resolve([]);

    Promise.all([cinemaPromise, screensPromise, showsPromise, bookingsPromise, theatersPromise, moviesPromise])
      .then(([cinData, scrData, shwData, bkgData, theatersData, movData]) => {
        // Resolve cinema information
        let resolvedCinema = cinData;
        if (!resolvedCinema && selectedCinemaId) {
          try {
            const customTheaters = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
            resolvedCinema = customTheaters.find((t) => Number(t.id) === Number(selectedCinemaId));
          } catch {}
        }
        if (!resolvedCinema && user?.theaterName) {
          try {
            const customTheaters = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
            resolvedCinema = customTheaters.find((t) => t.name?.toLowerCase() === user.theaterName?.toLowerCase());
          } catch {}
          if (!resolvedCinema) {
            resolvedCinema = {
              id: selectedCinemaId || Date.now(),
              name: user.theaterName,
              city: user.theaterCity || user.preferredCity || '',
              address: user.theaterAddress || `${user.theaterCity || user.preferredCity || ''} Multiplex`,
            };
          }
        }
        if (!resolvedCinema && selectedCinemaId) {
          resolvedCinema = FLAGSHIP_THEATERS.find((t) => Number(t.id) === Number(selectedCinemaId));
        }
        if (!resolvedCinema) {
          resolvedCinema = {
            id: selectedCinemaId || 1,
            name: user?.theaterName || (user?.preferredCity ? `${user.preferredCity} Cinema` : 'Cinema Multiplex'),
            city: user?.theaterCity || user?.preferredCity || '',
            address: user?.theaterAddress || (user?.preferredCity ? `${user.preferredCity} Location` : 'Multiplex Location'),
          };
        }
        setCinema(resolvedCinema);

        // Resolve screens (from backend or local storage cache)
        let scrList = Array.isArray(scrData) && scrData.length > 0 ? scrData : [];
        if (scrList.length === 0) {
          try {
            const cachedScreens = JSON.parse(localStorage.getItem('trio_screens_' + selectedCinemaId) || '[]');
            if (cachedScreens.length > 0) scrList = cachedScreens;
          } catch {}
        }
        setScreens(scrList);
        setDesignerScreenId(scrList[0]?.id || null);

        // Resolve shows (from backend or local storage cache)
        let shwList = Array.isArray(shwData) && shwData.length > 0 ? shwData : [];
        if (shwList.length === 0) {
          try {
            const cachedShows = JSON.parse(localStorage.getItem('trio_shows_' + selectedCinemaId) || '[]');
            if (cachedShows.length > 0) shwList = cachedShows;
          } catch {}
        }
        setShows(shwList);
        setBookings(bkgData);

        // Resolve movies from database + catalog
        const backendMovies = Array.isArray(movData) && movData.length > 0 ? movData : [];
        const combinedMovies = backendMovies.length > 0
          ? [
              ...backendMovies,
              ...MOVIES_CATALOG.filter((cm) => !backendMovies.some((bm) => bm.id === cm.id || bm.title?.toLowerCase() === cm.title?.toLowerCase())),
            ]
          : MOVIES_CATALOG;
        setMoviesList(combinedMovies);

        // Admin inspector theaters list
        let allTh = Array.isArray(theatersData) && theatersData.length > 0 ? theatersData : [];
        try {
          const custom = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
          const ids = new Set(allTh.map((t) => t.id));
          allTh = [...allTh, ...custom.filter((t) => !ids.has(t.id))];
        } catch {}
        if (allTh.length === 0) allTh = FLAGSHIP_THEATERS;
        setAllTheaters(allTh);

        const movieIds = [...new Set(shwList.map((s) => s.movieId).filter(Boolean))];
        setAssignedMovieIds(movieIds.length > 0 ? movieIds : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadManagerData();
  }, [selectedCinemaId]);

  // ── Computed metrics ──
  const totalSeats = useMemo(() => {
    return screens.reduce((acc, s) => {
      const saved = getScreenLayout(selectedCinemaId, s.id, s.name);
      const activeCount = layoutToDatabaseSeats(saved).filter(seat => seat.availability === 'ACTIVE').length;
      return acc + (activeCount || s.totalSeats || 0);
    }, 0);
  }, [screens, selectedCinemaId]);

  const avgOccupancy = useMemo(() => {
    if (shows.length === 0) return 0;
    return Math.round(shows.reduce((acc, s) => acc + (s.occupancyPercent || 0), 0) / shows.length);
  }, [shows]);

  const totalRevenue = useMemo(() => {
    return bookings.reduce((acc, b) => acc + Number(b.finalAmount || 0), 0);
  }, [bookings]);

  const todayShows = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return shows.filter(s => s.startTime && s.startTime.startsWith(today));
  }, [shows]);

  // ── Derived display info ──
  const theaterName = cinema?.name || user?.theaterName || (selectedCinemaId ? `Theater #${selectedCinemaId}` : 'Theater');
  const theaterCity = cinema?.city || user?.theaterCity || user?.preferredCity || '';
  const theaterAddress = cinema?.address || user?.theaterAddress || '';
  const managerDisplayName = user?.fullName || 'Manager';

  // ── Handlers ──
  const openDesignerForScreen = (screenId) => {
    setDesignerScreenId(screenId);
    setActivePage('layout-designer');
  };

  const handleSaveScreen = async (e) => {
    e.preventDefault();
    if (!screenForm.name.trim() || !selectedCinemaId) return;

    if (editingScreenId) {
      try {
        await showApi.updateScreen(editingScreenId, screenForm);
      } catch {
        // Offline fallback
      }
      setScreens(prev => {
        const next = prev.map(s =>
          s.id === editingScreenId
            ? { ...s, name: screenForm.name, screenType: screenForm.screenType, totalSeats: Number(screenForm.totalSeats) || s.totalSeats }
            : s
        );
        try {
          localStorage.setItem('trio_screens_' + selectedCinemaId, JSON.stringify(next));
        } catch {}
        return next;
      });
      showToast(`Updated ${screenForm.name}.`);
      setEditingScreenId(null);
      setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
      return;
    }

    const newId = Date.now();
    const created = {
      id: newId,
      name: screenForm.name,
      screenType: screenForm.screenType,
      totalSeats: Number(screenForm.totalSeats) || 40,
      rows: 'E (VIP), D (Platinum), C (Gold), B (Silver), A (Standard)',
    };
    try {
      const res = await showApi.createScreen(selectedCinemaId, created);
      if (res.data?.id) created.id = res.data.id;
    } catch {
      // Offline fallback
    }
    setScreens(prev => {
      const next = [...prev, created];
      try {
        localStorage.setItem('trio_screens_' + selectedCinemaId, JSON.stringify(next));
      } catch {}
      return next;
    });
    setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
    showToast(`Created ${created.name}. Opening Screen Layout Designer...`);
    openDesignerForScreen(created.id);
  };

  const handleDeleteScreen = (screenId, screenName) => {
    if (!window.confirm(`Delete "${screenName}"? This cannot be undone.`)) return;
    setScreens(prev => {
      const next = prev.filter(s => s.id !== screenId);
      try {
        localStorage.setItem('trio_screens_' + selectedCinemaId, JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast(`Deleted ${screenName}.`);
  };

  const handleLayoutSaved = (savedLayout, dbSeats) => {
    const activeCount = dbSeats.filter(s => s.availability === 'ACTIVE').length;
    setScreens(prev => {
      const next = prev.map(s => (Number(s.id) === Number(savedLayout.screenId) ? { ...s, totalSeats: activeCount } : s));
      try {
        localStorage.setItem('trio_screens_' + selectedCinemaId, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleMovieAssignment = (movieId) => {
    setAssignedMovieIds(prev =>
      prev.includes(movieId) ? prev.filter(id => id !== movieId) : [...prev, movieId]
    );
    showToast('Updated movie assignment for ' + theaterName);
  };

  const handleScheduleShow = async (e) => {
    e.preventDefault();
    if (!newShow.movieId || !newShow.screenId || !newShow.startTime) {
      showToast('Please fill in all show fields.');
      return;
    }

    const movie = moviesList.find(m => Number(m.id) === Number(newShow.movieId)) || MOVIES_CATALOG.find(m => Number(m.id) === Number(newShow.movieId));
    const scr = screens.find(s => Number(s.id) === Number(newShow.screenId));
    if (!scr) return;

    let created = {
      id: Date.now(),
      screenId: scr.id,
      screenName: scr.name,
      movieId: Number(newShow.movieId),
      movieTitle: movie?.title || `Movie #${newShow.movieId}`,
      startTime: newShow.startTime,
      reclinerPrice: pricing.recliner,
      primePrice: pricing.prime,
      classicPrice: pricing.classic,
      occupancyPercent: 0,
    };

    try {
      const showRes = await showApi.createShow({
        movieId: Number(newShow.movieId),
        theaterId: Number(selectedCinemaId) || 1,
        screenNumber: Number(scr.screenNumber || scr.id || 1),
        startTime: newShow.startTime,
        ticketPrice: pricing.prime || 250,
        availableSeats: scr.totalSeats || 50,
      });
      if (showRes?.data?.id) {
        created = { ...created, ...showRes.data };
      }
      showToast(`Show for "${created.movieTitle}" scheduled in database.`);
    } catch {
      showToast(`Scheduled "${created.movieTitle}" locally.`);
    }

    setShows(prev => {
      const next = [created, ...prev.filter(s => s.id !== created.id)];
      try {
        localStorage.setItem('trio_shows_' + selectedCinemaId, JSON.stringify(next));
      } catch {}
      return next;
    });
    setAssignedMovieIds(prev => [...new Set([...prev, created.movieId])]);
    setNewShow({ movieId: '', screenId: '', startTime: '' });
  };

  const handleDeleteShow = (showId, movieTitle) => {
    setShows(prev => {
      const next = prev.filter(s => s.id !== showId);
      try {
        localStorage.setItem('trio_shows_' + selectedCinemaId, JSON.stringify(next));
      } catch {}
      return next;
    });
    try {
      showApi.deleteShow(showId);
    } catch { /* ignore */ }
    showToast(`Removed show: ${movieTitle}`);
  };

  // ── No theater assigned state ──
  if (!selectedCinemaId && !isAdmin) {
    return (
      <div className="portal-shell">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: '1.25rem', padding: '2rem' }}>
          <Building2 size={48} color="var(--muted-foreground)" />
          <h2 style={{ fontSize: '1.4rem', color: 'var(--foreground)' }}>No Theater Assigned</h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '0.9rem', textAlign: 'center', maxWidth: '400px' }}>
            Your account ({user?.email}) does not have a theater assigned yet. Please contact the administrator to assign a theater to your manager account.
          </p>
          {onBack && (
            <button type="button" onClick={onBack} className="btn btn-secondary">
              <ArrowLeft size={14} /> Back to Storefront
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="portal-shell">
      {/* Sidebar */}
      <aside className="portal-sidebar" aria-label="Theater Manager Navigation">
        <div style={{ padding: '0.25rem 0.5rem' }}>
          <span className="badge badge-gold" style={{ marginBottom: '0.45rem' }}>
            <Building2 size={12} /> Role 2 • Theater Manager
          </span>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--foreground)' }}>
            {theaterName}
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            {theaterCity && <><MapPin size={11} /> {theaterCity} •</>} Assigned Scope Only
          </div>
        </div>

        {isAdmin && allTheaters.length > 0 && (
          <div style={{ padding: '0 0.5rem' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--muted-foreground)', display: 'block', marginBottom: '0.3rem' }}>
              Inspect Theater Node
            </label>
            <select
              value={selectedCinemaId || ''}
              onChange={(e) => setSelectedCinemaId(Number(e.target.value))}
              className="select-field"
              style={{ padding: '0.45rem 0.6rem', fontSize: '0.78rem' }}
            >
              {allTheaters.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.city})
                </option>
              ))}
            </select>
          </div>
        )}

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {MANAGER_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.65rem',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: active ? '1px solid rgba(201, 164, 92, 0.35)' : '1px solid transparent',
                  backgroundColor: active ? 'var(--accent-gold-bg)' : 'transparent',
                  color: active ? 'var(--accent-brass-text)' : 'var(--muted-foreground)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.84rem',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button type="button" onClick={loadManagerData} className="btn btn-secondary" style={{ width: '100%' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Sync Operations
          </button>
          {onBack && (
            <button type="button" onClick={onBack} className="btn btn-ghost" style={{ width: '100%' }}>
              <ArrowLeft size={14} /> Storefront
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div style={{ minWidth: 0 }}>
        <div className="portal-mobile-nav">
          {MANAGER_NAV.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  border: active ? '1px solid var(--accent-brass)' : '1px solid var(--border)',
                  backgroundColor: active ? 'var(--accent-gold-bg)' : 'var(--card)',
                  color: active ? 'var(--accent-brass-text)' : 'var(--foreground)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <Icon size={14} />
                {item.label}
              </button>
            );
          })}
        </div>

        <main className="portal-main">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                {theaterName} — {MANAGER_NAV.find(n => n.id === activePage)?.label}
              </h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                {theaterAddress && <>{theaterAddress} • </>}Manager: <strong style={{ color: 'var(--foreground)' }}>{managerDisplayName}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              {toast && (
                <span className="badge badge-green" style={{ padding: '0.45rem 0.8rem' }}>
                  <CheckCircle2 size={14} /> {toast}
                </span>
              )}
              {activePage !== 'layout-designer' && (
                <button type="button" onClick={() => setActivePage('screens')} className="btn btn-primary" style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}>
                  <Grid3X3 size={14} /> Screen Management &amp; Designer
                </button>
              )}
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', gap: '0.75rem', color: 'var(--muted-foreground)' }}>
              <RefreshCw size={20} className="spin" /> Loading theater data...
            </div>
          )}

          {/* 1. DASHBOARD */}
          {!loading && activePage === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Configured Screens</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
                    {screens.length} {screens.length === 1 ? 'Screen' : 'Screens'}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>
                    {totalSeats > 0 ? `${totalSeats} active layout seats` : 'No seats configured yet'}
                  </span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Today&apos;s Scheduled Shows</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700 }}>
                    {todayShows.length} {todayShows.length === 1 ? 'Show' : 'Shows'}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: shows.length > 0 ? 'var(--success)' : 'var(--muted-foreground)' }}>
                    {shows.length} total scheduled • {assignedMovieIds.length} titles
                  </span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Average Occupancy</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: avgOccupancy > 0 ? 'var(--accent-brass-text)' : 'var(--muted-foreground)' }}>
                    {avgOccupancy > 0 ? `${avgOccupancy}%` : '—'}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>
                    {shows.length > 0 ? 'Across all auditoriums' : 'Schedule shows to track'}
                  </span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Box-Office Revenue</span>
                  <div className="font-mono" style={{ fontSize: '1.6rem', fontWeight: 700, color: totalRevenue > 0 ? 'var(--success)' : 'var(--muted-foreground)' }}>
                    {totalRevenue > 0 ? `₹${totalRevenue.toLocaleString('en-IN')}` : '₹0'}
                  </div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>
                    {bookings.length > 0 ? `${bookings.length} bookings` : 'No bookings yet'}
                  </span>
                </div>
              </div>

              {/* Quick Actions when empty */}
              {screens.length === 0 && (
                <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
                  <Tv size={40} color="var(--primary)" style={{ marginBottom: '0.75rem' }} />
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Get Started — Create Your First Screen</h3>
                  <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem', marginBottom: '1rem', maxWidth: '500px', margin: '0 auto 1rem' }}>
                    Set up auditoriums with custom screen types, design seat layouts, assign movies, and start scheduling shows.
                  </p>
                  <button type="button" onClick={() => setActivePage('screens')} className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
                    <Plus size={15} /> Create Screen
                  </button>
                </div>
              )}

              {/* Summary Cards */}
              {(screens.length > 0 || shows.length > 0) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                  {/* Screens Summary */}
                  <div className="surface-card" style={{ padding: '1.15rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <Tv size={16} color="var(--primary)" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Screens Overview</span>
                    </div>
                    {screens.map(s => {
                      const saved = getScreenLayout(selectedCinemaId, s.id, s.name);
                      const activeCount = layoutToDatabaseSeats(saved).filter(seat => seat.availability === 'ACTIVE').length;
                      return (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                          <span style={{ fontWeight: 600 }}>{s.name}</span>
                          <span style={{ color: 'var(--muted-foreground)' }}>{activeCount || s.totalSeats || 0} seats • {s.screenType}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Recent Shows */}
                  <div className="surface-card" style={{ padding: '1.15rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <Calendar size={16} color="var(--primary)" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Recent Scheduled Shows</span>
                    </div>
                    {shows.length === 0 ? (
                      <p style={{ color: 'var(--muted-foreground)', fontSize: '0.82rem' }}>No shows scheduled yet. Go to Shows tab to schedule.</p>
                    ) : (
                      shows.slice(0, 5).map(s => (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                          <span style={{ fontWeight: 600 }}>{s.movieTitle}</span>
                          <span style={{ color: 'var(--muted-foreground)' }}>{s.screenName}</span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Recent Bookings */}
                  <div className="surface-card" style={{ padding: '1.15rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <Activity size={16} color="var(--success)" />
                      <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Recent Bookings</span>
                    </div>
                    {bookings.length === 0 ? (
                      <p style={{ color: 'var(--muted-foreground)', fontSize: '0.82rem' }}>No bookings recorded yet.</p>
                    ) : (
                      bookings.slice(0, 5).map(b => (
                        <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border)', fontSize: '0.82rem' }}>
                          <span style={{ fontWeight: 600 }}>{b.movieTitle || b.bookingReference}</span>
                          <span className="font-mono" style={{ color: 'var(--success)' }}>₹{Number(b.finalAmount || 0).toFixed(0)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Heat Map & Analytics (only if data exists) */}
              {screens.length > 0 && (
                <ScreenHeatMapView theaterId={selectedCinemaId} screens={screens} />
              )}

              {shows.length > 0 && bookings.length > 0 && (
                <AnalyticsDashboard
                  movies={moviesList.filter(m => assignedMovieIds.includes(m.id))}
                  shows={shows}
                  bookings={bookings}
                  role="THEATER_MANAGER"
                  cinemaName={theaterName}
                />
              )}
            </div>
          )}

          {/* 2. SCREEN MANAGEMENT */}
          {!loading && activePage === 'screens' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Plus size={16} color="var(--primary)" /> {editingScreenId ? 'Edit Screen Details' : 'Create Screen'}
                </h2>
                <form onSubmit={handleSaveScreen} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input
                    type="text"
                    required
                    placeholder="Screen Name (e.g. Screen 1 - IMAX Laser)"
                    value={screenForm.name}
                    onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })}
                    className="input-field"
                  />
                  <select
                    value={screenForm.screenType}
                    onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })}
                    className="select-field"
                  >
                    <option value="IMAX_LASER">IMAX Laser 4K</option>
                    <option value="DOLBY_ATMOS">Dolby Atmos</option>
                    <option value="4DX">4DX Dynamic Motion</option>
                    <option value="VIP_GOLD">VIP Gold Recliners</option>
                    <option value="STANDARD">Standard</option>
                  </select>
                  <input
                    type="number"
                    min={16}
                    max={300}
                    placeholder="Total Seats"
                    value={screenForm.totalSeats}
                    onChange={(e) => setScreenForm({ ...screenForm, totalSeats: e.target.value })}
                    className="input-field"
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                      {editingScreenId ? 'Save Screen Changes' : 'Create & Open Designer'}
                    </button>
                    {editingScreenId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingScreenId(null);
                          setScreenForm({ name: '', screenType: 'DOLBY_ATMOS', totalSeats: 40 });
                        }}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem' }}>Auditoriums ({screens.length})</h2>
                {screens.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.85rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                    No screens created yet. Use the form to add your first screen.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {screens.map((s) => {
                      const savedLayout = getScreenLayout(selectedCinemaId, s.id, s.name);
                      const dbSeats = layoutToDatabaseSeats(savedLayout);
                      const activeSeats = dbSeats.filter(seat => seat.availability === 'ACTIVE').length;
                      return (
                        <div key={s.id} style={{ padding: '1rem', background: 'var(--background)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.94rem' }}>{s.name}</span>
                            <span className="badge badge-blue">{s.screenType}</span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>
                            Active Capacity: <strong style={{ color: 'var(--foreground)' }}>{activeSeats || s.totalSeats || 0} seats</strong> • Matrix: {savedLayout.rows.length} rows × {savedLayout.cols} cols
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => openDesignerForScreen(s.id)}
                              className="btn btn-primary"
                              style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                            >
                              <Grid3X3 size={14} /> Open Layout Designer
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingScreenId(s.id);
                                setScreenForm({ name: s.name, screenType: s.screenType, totalSeats: s.totalSeats });
                              }}
                              className="btn btn-secondary"
                              style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem' }}
                            >
                              <Edit3 size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteScreen(s.id, s.name)}
                              className="btn btn-ghost"
                              style={{ padding: '0.42rem 0.8rem', fontSize: '0.78rem', color: '#f87171' }}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. SCREEN LAYOUT DESIGNER */}
          {!loading && activePage === 'layout-designer' && (
            screens.length === 0 ? (
              <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <Grid3X3 size={40} color="var(--muted-foreground)" style={{ marginBottom: '0.75rem' }} />
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>No Screens Available</h3>
                <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  Create a screen first from the Screen Management tab to design its layout.
                </p>
                <button type="button" onClick={() => setActivePage('screens')} className="btn btn-primary">
                  <Plus size={15} /> Go to Screen Management
                </button>
              </div>
            ) : (
              <ScreenLayoutDesigner
                theaterId={selectedCinemaId}
                theaterName={theaterName}
                screens={screens}
                initialScreenId={designerScreenId || screens[0]?.id}
                onLayoutSaved={handleLayoutSaved}
              />
            )
          )}

          {/* 4. MOVIES */}
          {!loading && activePage === 'movies' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>Assign Movies to {theaterName}</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)', marginBottom: '1rem' }}>
                Toggle active catalog titles licensed for screening at this multiplex.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.85rem' }}>
                {moviesList.map((m) => {
                  const assigned = assignedMovieIds.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: '0.9rem',
                        backgroundColor: 'var(--background)',
                        border: assigned ? '1px solid var(--primary-border)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.75rem',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>{m.language} • {m.durationMins}m</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMovieAssignment(m.id)}
                        className={`btn ${assigned ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '0.4rem 0.7rem', fontSize: '0.76rem', flexShrink: 0 }}
                      >
                        {assigned ? 'Assigned' : 'Assign'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. SEAT PRICING */}
          {!loading && activePage === 'seats' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
              <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <h2 style={{ fontSize: '1.05rem' }}>Seat Tier Pricing Configurator</h2>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--accent-brass-text)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
                    <Crown size={14} /> VIP Recliner Luxe (₹)
                  </label>
                  <input type="number" value={pricing.recliner} onChange={(e) => setPricing({ ...pricing, recliner: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--primary-text)', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                    Gold / Platinum Prime (₹)
                  </label>
                  <input type="number" value={pricing.prime} onChange={(e) => setPricing({ ...pricing, prime: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', fontWeight: 700, display: 'block', marginBottom: '0.35rem' }}>
                    Standard / Silver (₹)
                  </label>
                  <input type="number" value={pricing.classic} onChange={(e) => setPricing({ ...pricing, classic: Number(e.target.value) })} className="input-field" />
                </div>
                <button type="button" onClick={() => showToast('Updated seat pricing tiers for upcoming shows.')} className="btn btn-primary">
                  Save Pricing Matrix
                </button>
              </div>

              <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h2 style={{ fontSize: '1.05rem' }}>Need to rearrange rows, aisles, or broken seats?</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', lineHeight: 1.55 }}>
                  Use the visual Screen Layout Designer to manage Standard, Silver, Gold, Platinum, VIP, Couple, and Wheelchair seats with drag-and-drop aisles and exits.
                </p>
                <button type="button" onClick={() => setActivePage('layout-designer')} className="btn btn-outline-primary">
                  <Grid3X3 size={15} /> Launch Screen Layout Designer
                </button>
              </div>
            </div>
          )}

          {/* 6. SHOWS */}
          {!loading && activePage === 'shows' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Schedule Form */}
              {screens.length === 0 ? (
                <div className="surface-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                  <Tv size={32} color="var(--muted-foreground)" style={{ marginBottom: '0.5rem' }} />
                  <p style={{ color: 'var(--muted-foreground)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                    Create screens first before scheduling shows.
                  </p>
                  <button type="button" onClick={() => setActivePage('screens')} className="btn btn-primary" style={{ fontSize: '0.82rem' }}>
                    <Plus size={14} /> Create Screen
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleScheduleShow}
                  className="surface-card"
                  style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}
                >
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Movie</label>
                    <select value={newShow.movieId} onChange={(e) => setNewShow({ ...newShow, movieId: Number(e.target.value) })} className="select-field">
                      <option value="">Select Movie...</option>
                      {moviesList.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.title} {m.language ? `(${m.language})` : ''} {assignedMovieIds.includes(m.id) ? '★' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Auditorium</label>
                    <select value={newShow.screenId} onChange={(e) => setNewShow({ ...newShow, screenId: Number(e.target.value) })} className="select-field">
                      <option value="">Select Screen...</option>
                      {screens.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>Showtime</label>
                    <input type="datetime-local" value={newShow.startTime} onChange={(e) => setNewShow({ ...newShow, startTime: e.target.value })} className="input-field" />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ height: '39px' }}>
                    <Plus size={15} /> Schedule Show
                  </button>
                </form>
              )}

              {/* Shows Table */}
              <div className="surface-card" style={{ padding: '1.15rem' }}>
                <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Scheduled Shows ({shows.length})</h2>
                {shows.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.85rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                    No shows scheduled yet. {screens.length > 0 ? 'Use the form above to schedule a show.' : 'Create screens first.'}
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Movie</th>
                          <th>Auditorium</th>
                          <th>Showtime</th>
                          <th>Tier Pricing (VIP / Prime / Classic)</th>
                          <th>Occupancy</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {shows.map((s) => (
                          <tr key={s.id}>
                            <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{s.movieTitle}</td>
                            <td style={{ whiteSpace: 'nowrap' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                                <Tv size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                                <span>{s.screenName}</span>
                              </span>
                            </td>
                            <td className="font-mono" style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                              {new Date(s.startTime).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="font-mono" style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                              ₹{s.reclinerPrice || pricing.recliner} / ₹{s.primePrice || pricing.prime} / ₹{s.classicPrice || pricing.classic}
                            </td>
                            <td>
                              <span className={`badge ${(s.occupancyPercent || 0) >= 85 ? 'badge-primary' : (s.occupancyPercent || 0) > 0 ? 'badge-green' : 'badge-blue'}`}>
                                {(s.occupancyPercent || 0) > 0 ? `${s.occupancyPercent}% Fill` : 'New'}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => handleDeleteShow(s.id, s.movieTitle)}
                                className="btn btn-ghost"
                                style={{ padding: '0.3rem 0.5rem', fontSize: '0.74rem', color: '#f87171' }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 7. REPORTS */}
          {!loading && activePage === 'reports' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.1rem' }}>Admissions &amp; Booking Reports ({bookings.length})</h2>
                <button type="button" onClick={() => showToast(`Exported ${bookings.length} records for ${theaterName}.`)} className="btn btn-secondary">
                  <Download size={15} /> Export Theater Report
                </button>
              </div>
              {bookings.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.85rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                  No booking reports yet. Bookings will appear here as customers book shows at {theaterName}.
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Booking Ref</th>
                        <th>Movie</th>
                        <th>Customer Email</th>
                        <th>Seats Allocated</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="font-mono" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>{b.bookingReference}</td>
                          <td style={{ fontWeight: 600 }}>{b.movieTitle}</td>
                          <td>{b.userEmail || '—'}</td>
                          <td style={{ fontWeight: 700 }}>{b.seatNumbers || '—'}</td>
                          <td className="font-mono" style={{ fontWeight: 700 }}>₹{Number(b.finalAmount || 0).toFixed(2)}</td>
                          <td><span className="badge badge-green">{b.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 8. ANALYTICS & HEAT MAP */}
          {!loading && activePage === 'revenue' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {screens.length > 0 ? (
                <ScreenHeatMapView theaterId={selectedCinemaId} screens={screens} />
              ) : (
                <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--muted-foreground)' }}>
                  <BarChart3 size={40} style={{ marginBottom: '0.5rem' }} />
                  <p>Create screens and schedule shows to see analytics and heat maps.</p>
                </div>
              )}
              {shows.length > 0 || bookings.length > 0 ? (
                <AnalyticsDashboard
                  movies={moviesList.filter(m => assignedMovieIds.includes(m.id))}
                  shows={shows}
                  bookings={bookings}
                  role="THEATER_MANAGER"
                  cinemaName={theaterName}
                />
              ) : (
                <div className="surface-card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--muted-foreground)', fontSize: '0.85rem' }}>
                  Analytics dashboard will populate when shows are scheduled and bookings are made.
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
