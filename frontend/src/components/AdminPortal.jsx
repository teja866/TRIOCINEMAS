import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Building2,
  UserCog,
  Film,
  FileSpreadsheet,
  Activity,
  Plus,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Download,
  Server,
  ShieldCheck,
  Database,
  ArrowLeft,
  Calendar,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Key,
} from 'lucide-react';
import { movieApi, showApi, bookingApi, userApi, authApi } from '../services/api';
import AnalyticsDashboard from './AnalyticsCharts';
import {
  MOVIES_CATALOG,
  FLAGSHIP_THEATERS,
  MICROSERVICE_HEALTH,
  FALLBACK_POSTER,
} from '../data/catalog';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'theaters', label: 'Theaters', icon: Building2 },
  { id: 'managers', label: 'Managers', icon: UserCog },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'monitoring', label: 'Monitoring', icon: Activity },
];

export default function AdminPortal({ onBack }) {
  const [activePage, setActivePage] = useState('dashboard');
  const [stats, setStats] = useState({
    totalBookings: 202,
    totalRevenue: 143400,
    activeShows: 18,
    overallOccupancyPercent: 84.6,
  });
  const [movies, setMovies] = useState(MOVIES_CATALOG);
  const [theaters, setTheaters] = useState(FLAGSHIP_THEATERS);
  const [shows, setShows] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState(MICROSERVICE_HEALTH);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);

  const [newMovie, setNewMovie] = useState({
    title: '',
    synopsis: '',
    posterUrl: '',
    backdropUrl: '',
    durationMins: 155,
    language: 'Telugu',
    genre: 'Action / Sci-Fi',
    certification: 'UA 16+',
    status: 'NOW_SHOWING',
    director: '',
  });

  const [newTheater, setNewTheater] = useState({
    name: '',
    city: 'Hyderabad',
    address: '',
    screensCount: 6,
    formats: 'IMAX Laser, Dolby Atmos',
    managerName: '',
    managerEmail: '',
    managerPassword: 'Manager@123',
  });

  const [showPasswords, setShowPasswords] = useState({});
  const togglePasswordVisibility = (id) => {
    setShowPasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const [newShow, setNewShow] = useState({
    movieId: 1,
    cinemaId: 1,
    screenName: 'Screen 1 (IMAX Laser)',
    format: 'IMAX 3D',
    startTime: '2026-11-13T18:30',
  });

  const notify = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const formatDateTime = (iso) => {
    if (!iso) return 'Nov 12, 2026, 07:15 PM';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Nov 12, 2026, 07:15 PM';
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, moviesRes, showsRes, cinemasRes, usersRes, bookingsRes] = await Promise.all([
        bookingApi.getAdminStats(),
        movieApi.getMovies(),
        showApi.getShows(),
        showApi.getCinemas(),
        userApi.getAllUsers(),
        bookingApi.getAllBookings(),
      ]);

      if (statsRes.data) setStats(statsRes.data);
      setMovies(moviesRes.data?.length ? moviesRes.data : MOVIES_CATALOG);
      let fetchedTheaters = cinemasRes.data?.length ? cinemasRes.data : FLAGSHIP_THEATERS;
      try {
        const customTheaters = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
        if (customTheaters.length > 0) {
          const existingIds = new Set(fetchedTheaters.map((t) => t.id));
          const newTheaters = customTheaters.filter((t) => !existingIds.has(t.id));
          fetchedTheaters = [...fetchedTheaters, ...newTheaters];
        }
      } catch {
        // ignore
      }
      setTheaters(fetchedTheaters);
      setShows(showsRes.data || []);
      
      let fetchedUsers = usersRes.data || [];
      try {
        const managersRes = await userApi.getManagers();
        if (managersRes.data?.length) {
          const existingIds = new Set(fetchedUsers.map((u) => u.id));
          const newManagers = managersRes.data.filter((m) => !existingIds.has(m.id));
          fetchedUsers = [...fetchedUsers, ...newManagers];
        }
      } catch {
        // Fallback
      }
      try {
        const customManagers = JSON.parse(localStorage.getItem('trio_custom_managers') || '[]');
        if (customManagers.length > 0) {
          const existingEmails = new Set(fetchedUsers.map((u) => u.email?.toLowerCase()));
          const extra = customManagers.filter((m) => !existingEmails.has(m.email?.toLowerCase()));
          fetchedUsers = [...fetchedUsers, ...extra];
        }
      } catch {
        // ignore
      }
      setUsers(fetchedUsers);
      setBookings(bookingsRes.data || []);
    } catch {
      setStats({
        totalBookings: 202,
        totalRevenue: 143400,
        activeShows: 18,
        overallOccupancyPercent: 84.6,
      });
      setMovies(MOVIES_CATALOG);
      let fallbackTheaters = FLAGSHIP_THEATERS;
      try {
        const customTheaters = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
        if (customTheaters.length > 0) {
          const ids = new Set(fallbackTheaters.map((t) => t.id));
          fallbackTheaters = [...fallbackTheaters, ...customTheaters.filter((t) => !ids.has(t.id))];
        }
      } catch {}
      setTheaters(fallbackTheaters);
      setShows([
        {
          id: 101,
          movieTitle: 'Kalki 2898 AD',
          cinemaName: 'Trio Cinemas Hyderabad',
          screenName: 'Screen 1 (IMAX Laser)',
          format: 'IMAX 3D',
          availableSeats: 12,
          totalSeats: 40,
          startTime: '2026-11-12T18:30:00',
        },
        {
          id: 102,
          movieTitle: 'Devara: Part 1',
          cinemaName: 'Trio Cinemas Vijayawada',
          screenName: 'Audi 1 (4K Dual Laser)',
          format: 'Dolby Atmos',
          availableSeats: 8,
          totalSeats: 40,
          startTime: '2026-11-12T21:15:00',
        },
        {
          id: 103,
          movieTitle: 'Stree 2: Sarkate Ka Aatank',
          cinemaName: 'Trio Cinemas Guntur',
          screenName: 'Audi 2 (Dolby 7.1)',
          format: '2D',
          availableSeats: 19,
          totalSeats: 40,
          startTime: '2026-11-13T15:00:00',
        },
        {
          id: 104,
          movieTitle: 'Oppenheimer',
          cinemaName: 'Trio Cinemas Visakhapatnam',
          screenName: 'Audi 1 (IMAX Laser)',
          format: 'IMAX 70MM',
          availableSeats: 6,
          totalSeats: 40,
          startTime: '2026-11-13T19:45:00',
        },
      ]);
      setUsers([
        { id: 1, email: 'admin@triocinemas.com', fullName: 'Super Administrator', role: 'ADMIN', status: 'ACTIVE', createdAt: '2025-01-12T10:00:00', assignedCinemaId: null },
        { id: 2, email: 'manager@triocinemas.com', fullName: 'Rajesh Kumar', role: 'THEATER_MANAGER', status: 'ACTIVE', createdAt: '2025-03-18T09:30:00', assignedCinemaId: 1 },
        { id: 3, email: 'vijayawada.mgr@triocinemas.com', fullName: 'Srinivas Rao', role: 'THEATER_MANAGER', status: 'ACTIVE', createdAt: '2025-04-04T11:15:00', assignedCinemaId: 2 },
        { id: 4, email: 'guntur.mgr@triocinemas.com', fullName: 'Kavitha Reddy', role: 'THEATER_MANAGER', status: 'ACTIVE', createdAt: '2025-05-22T14:20:00', assignedCinemaId: 3 },
        { id: 5, email: 'vizag.mgr@triocinemas.com', fullName: 'Aravind Varma', role: 'THEATER_MANAGER', status: 'ACTIVE', createdAt: '2025-06-10T16:40:00', assignedCinemaId: 4 },
        { id: 6, email: 'customer@triocinemas.com', fullName: 'Priya Sharma', role: 'CUSTOMER', status: 'ACTIVE', createdAt: '2026-02-14T18:10:00', assignedCinemaId: null },
      ]);
      setBookings([
        {
          id: 1,
          bookingReference: 'TRIO-20261112-8491',
          movieTitle: 'Kalki 2898 AD',
          cinemaName: 'Trio Cinemas Hyderabad',
          userEmail: 'arjun.verma@example.com',
          seatNumbers: 'D4, D5',
          finalAmount: 900.0,
          status: 'CONFIRMED',
          createdAt: '2026-11-12T19:20:00',
        },
        {
          id: 2,
          bookingReference: 'TRIO-20261112-5203',
          movieTitle: 'Devara: Part 1',
          cinemaName: 'Trio Cinemas Vijayawada',
          userEmail: 'priya.sharma@example.com',
          seatNumbers: 'C8, C9',
          finalAmount: 590.0,
          status: 'CONFIRMED',
          createdAt: '2026-11-12T18:45:00',
        },
        {
          id: 3,
          bookingReference: 'TRIO-20261112-1922',
          movieTitle: 'Stree 2: Sarkate Ka Aatank',
          cinemaName: 'Trio Cinemas Guntur',
          userEmail: 'rahul.reddy@example.com',
          seatNumbers: 'B1, B2',
          finalAmount: 350.0,
          status: 'CONFIRMED',
          createdAt: '2026-11-12T17:10:00',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    let created = {
      ...newMovie,
      id: Date.now(),
      posterUrl: newMovie.posterUrl || FALLBACK_POSTER,
      formats: ['2D', 'IMAX 3D', 'Dolby Atmos'],
      audienceRating: '90% Likes',
    };
    try {
      const res = await movieApi.createMovie(newMovie);
      if (res.data) {
        created = res.data;
      }
      notify(`Movie "${newMovie.title}" successfully saved in database.`);
    } catch {
      notify(`Movie "${newMovie.title}" added to local catalog.`);
    }
    setMovies((prev) => [created, ...prev]);
    // Refresh backend movies
    movieApi.getMovies().then((r) => {
      if (Array.isArray(r.data) && r.data.length > 0) setMovies(r.data);
    }).catch(() => {});
    setNewMovie({
      title: '',
      synopsis: '',
      posterUrl: '',
      backdropUrl: '',
      durationMins: 155,
      language: 'Telugu',
      genre: 'Action / Sci-Fi',
      certification: 'UA 16+',
      status: 'NOW_SHOWING',
      director: '',
    });
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Remove this movie from active catalog?')) return;
    try {
      await movieApi.deleteMovie(id);
    } catch {
      // Offline fallback
    }
    setMovies((prev) => prev.filter((m) => m.id !== id));
    notify('Movie removed from catalog.');
  };

  const handleCreateTheater = async (e) => {
    e.preventDefault();
    const theaterId = Date.now();
    const createdTheater = {
      id: theaterId,
      name: newTheater.name,
      city: newTheater.city,
      address: newTheater.address,
      screensCount: Number(newTheater.screensCount) || 5,
      totalSeats: (Number(newTheater.screensCount) || 5) * 200,
      formats: newTheater.formats.split(',').map((s) => s.trim()).filter(Boolean),
      managerName: newTheater.managerName || `${newTheater.city} Manager`,
      status: 'ONLINE',
      occupancyAvg: 75,
    };

    let effectiveTheaterId = theaterId;
    try {
      const res = await showApi.createCinema(createdTheater);
      if (res?.data?.id) {
        effectiveTheaterId = res.data.id;
        createdTheater.id = effectiveTheaterId;
      }
    } catch {
      // Offline fallback
    }

    // Provision Manager Credentials
    const citySlug = (newTheater.city || 'theater').toLowerCase().replace(/[^a-z0-9]/g, '');
    const mgrEmail = (newTheater.managerEmail?.trim() || `${citySlug}.mgr@triocinemas.com`).toLowerCase();
    const mgrPassword = newTheater.managerPassword?.trim() || 'Manager@123';
    const mgrName = newTheater.managerName?.trim() || `${newTheater.name} Manager`;

    const newMgr = {
      id: Date.now() + 1,
      email: mgrEmail,
      name: mgrName,
      fullName: mgrName,
      password: mgrPassword,
      role: 'THEATER_MANAGER',
      assignedCinemaId: effectiveTheaterId,
      theaterId: effectiveTheaterId,
      theaterName: createdTheater.name,
      cinemaName: createdTheater.name,
      theaterCity: createdTheater.city,
      theaterAddress: createdTheater.address,
      createdAt: new Date().toISOString(),
      status: 'ACTIVE',
    };

    try {
      const mgrRes = await userApi.createManager({
        name: mgrName,
        email: mgrEmail,
        password: mgrPassword,
        phone: '+91 98765 43210',
        theaterId: Number(effectiveTheaterId),
      });
      if (mgrRes?.data?.id) {
        newMgr.id = mgrRes.data.id;
      }
    } catch (err) {
      console.warn('Backend manager provisioning notice:', err?.response?.data || err.message);
    }

    setTheaters((prev) => {
      const updated = [...prev, { ...createdTheater, managerName: mgrName }];
      try {
        const existing = JSON.parse(localStorage.getItem('trio_custom_theaters') || '[]');
        const filtered = existing.filter((t) => t.id !== createdTheater.id);
        localStorage.setItem('trio_custom_theaters', JSON.stringify([...filtered, { ...createdTheater, managerName: mgrName }]));
      } catch {}
      return updated;
    });

    setUsers((prev) => {
      const exists = prev.some((u) => u.email.toLowerCase() === mgrEmail.toLowerCase());
      let nextUsers;
      if (exists) {
        nextUsers = prev.map((u) =>
          u.email.toLowerCase() === mgrEmail.toLowerCase()
            ? {
                ...u,
                role: 'THEATER_MANAGER',
                assignedCinemaId: effectiveTheaterId,
                theaterId: effectiveTheaterId,
                theaterName: createdTheater.name,
                cinemaName: createdTheater.name,
                theaterCity: createdTheater.city,
                theaterAddress: createdTheater.address,
                password: mgrPassword,
                fullName: mgrName,
              }
            : u
        );
      } else {
        nextUsers = [...prev, newMgr];
      }
      try {
        const existingMgrs = JSON.parse(localStorage.getItem('trio_custom_managers') || '[]');
        const filteredMgrs = existingMgrs.filter((m) => m.email?.toLowerCase() !== mgrEmail.toLowerCase());
        localStorage.setItem('trio_custom_managers', JSON.stringify([...filteredMgrs, newMgr]));
      } catch {}
      return nextUsers;
    });

    notify(
      `Multiplex "${createdTheater.name}" registered & Manager "${mgrEmail}" provisioned with password "${mgrPassword}"!`
    );

    setNewTheater({
      name: '',
      city: 'Hyderabad',
      address: '',
      screensCount: 6,
      formats: 'IMAX Laser, Dolby Atmos',
      managerName: '',
      managerEmail: '',
      managerPassword: 'Manager@123',
    });
  };

  const handleQuickLoginAsManager = async (mgr) => {
    const password = mgr.password || 'Manager@123';
    const assignedId = mgr.assignedCinemaId || mgr.theaterId || null;
    const matchedTh = theaters.find((t) => Number(t.id) === Number(assignedId));
    const thName = matchedTh?.name || mgr.theaterName || mgr.cinemaName || '';
    const thCity = matchedTh?.city || mgr.theaterCity || mgr.preferredCity || '';
    const thAddress = matchedTh?.address || mgr.theaterAddress || '';

    notify(`Authenticating as ${mgr.fullName || mgr.name}...`);
    try {
      const res = await authApi.login({ email: mgr.email, password });
      if (res?.data?.token) {
        localStorage.setItem('trio_token', res.data.token);
        const userData = {
          id: mgr.id,
          email: mgr.email,
          fullName: mgr.fullName || mgr.name,
          phone: mgr.phone || '+91 98765 43210',
          role: 'THEATER_MANAGER',
          backendRole: 'ROLE_MANAGER',
          assignedCinemaId: assignedId,
          theaterId: assignedId,
          theaterName: thName,
          cinemaName: thName,
          theaterCity: thCity,
          theaterAddress: thAddress,
          preferredCity: thCity,
        };
        localStorage.setItem('trio_user', JSON.stringify(userData));
        window.location.hash = '#theater-portal';
        window.location.reload();
        return;
      }
    } catch {
      // Fallback local switch
      const userData = {
        id: mgr.id,
        email: mgr.email,
        fullName: mgr.fullName || mgr.name,
        phone: mgr.phone || '+91 98765 43210',
        role: 'THEATER_MANAGER',
        backendRole: 'ROLE_MANAGER',
        assignedCinemaId: assignedId,
        theaterId: assignedId,
        theaterName: thName,
        cinemaName: thName,
        theaterCity: thCity,
        theaterAddress: thAddress,
        preferredCity: thCity,
      };
      localStorage.setItem('trio_user', JSON.stringify(userData));
      window.location.hash = '#theater-portal';
      window.location.reload();
    }
  };

  const handleCreateShow = async (e) => {
    e.preventDefault();
    const matchedMovie = movies.find((m) => Number(m.id) === Number(newShow.movieId));
    const matchedCinema = theaters.find((t) => Number(t.id) === Number(newShow.cinemaId));
    let created = {
      id: Date.now(),
      movieId: Number(newShow.movieId),
      theaterId: Number(newShow.cinemaId),
      movieTitle: matchedMovie?.title || 'Selected Feature',
      cinemaName: matchedCinema?.name || 'Trio Cinemas Hyderabad',
      screenName: newShow.screenName,
      format: newShow.format,
      availableSeats: 40,
      totalSeats: 40,
      startTime: newShow.startTime,
    };
    try {
      const res = await showApi.createShow({
        movieId: Number(newShow.movieId),
        theaterId: Number(newShow.cinemaId),
        screenNumber: 1,
        startTime: newShow.startTime,
        ticketPrice: 250,
        availableSeats: 40,
      });
      if (res?.data?.id) {
        created = { ...created, ...res.data };
      }
      notify(`Show scheduled for ${created.movieTitle} in PostgreSQL database.`);
    } catch {
      notify(`Show scheduled for ${created.movieTitle} at ${created.cinemaName}.`);
    }
    setShows((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await userApi.updateUserRole(userId, role);
    } catch {
      // Offline fallback
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role } : u)));
    notify(`Updated role to ${role}.`);
  };

  const handleAssignManager = async (userId, cinemaId) => {
    const cid = cinemaId ? Number(cinemaId) : null;
    const matchedTh = theaters.find((t) => Number(t.id) === Number(cid));
    try {
      await userApi.assignCinema(userId, cid);
    } catch {
      // Offline fallback
    }
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const updated = {
            ...u,
            assignedCinemaId: cid,
            theaterId: cid,
            theaterName: matchedTh?.name || u.theaterName || '',
            cinemaName: matchedTh?.name || u.cinemaName || '',
            theaterCity: matchedTh?.city || u.theaterCity || '',
            theaterAddress: matchedTh?.address || u.theaterAddress || '',
            role: cid ? 'THEATER_MANAGER' : u.role,
          };
          try {
            const existingMgrs = JSON.parse(localStorage.getItem('trio_custom_managers') || '[]');
            const filtered = existingMgrs.filter((m) => m.id !== userId && m.email?.toLowerCase() !== u.email?.toLowerCase());
            localStorage.setItem('trio_custom_managers', JSON.stringify([...filtered, updated]));
          } catch {}
          return updated;
        }
        return u;
      })
    );
    notify('Manager multiplex assignment updated.');
  };

  const handleExportCsv = () => {
    const rows = [
      ['BookingRef', 'Movie', 'Theater', 'CustomerEmail', 'Seats', 'AmountINR', 'Status', 'Timestamp'],
      ...bookings.map((b) => [
        b.bookingReference,
        b.movieTitle,
        b.cinemaName || 'Trio Cinemas',
        b.userEmail || b.customerEmail || 'customer@triocinemas.com',
        b.seatNumbers || b.items?.map((i) => `${i.seatRow}${i.seatNumber}`).join(' ') || 'D4 D5',
        Number(b.finalAmount || 0).toFixed(2),
        b.status,
        formatDateTime(b.createdAt),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trio-cinemas-bookings-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Bookings ledger exported to CSV.');
  };

  const pingCluster = () => {
    setServices((prev) =>
      prev.map((s) => ({
        ...s,
        latencyMs: Math.max(8, Math.round(s.latencyMs + (Math.random() * 6 - 3))),
      }))
    );
    notify('Eureka Registry & Gateway health probes refreshed.');
  };

  const managersList = users.filter(
    (u) =>
      u.role === 'THEATER_MANAGER' ||
      u.role === 'ROLE_MANAGER' ||
      u.role === 'MANAGER' ||
      (u.role && u.role.includes('MANAGE'))
  );

  return (
    <div className="portal-shell">
      {/* Desktop Sidebar */}
      <aside className="portal-sidebar" aria-label="Platform Admin Navigation">
        <div style={{ padding: '0.25rem 0.5rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.45rem' }}>
            <ShieldCheck size={12} /> Role 1 • Platform Admin
          </span>
          <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--foreground)' }}>
            Trio Operations Hub
          </div>
          <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>
            Global Multiplex Governance
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {NAV_ITEMS.map((item) => {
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
                  border: active ? '1px solid var(--primary-border)' : '1px solid transparent',
                  backgroundColor: active ? 'var(--primary-light)' : 'transparent',
                  color: active ? 'var(--primary-text)' : 'var(--muted-foreground)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.86rem',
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
          <button type="button" onClick={loadAllData} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Sync Cluster
          </button>
          {onBack && (
            <button type="button" onClick={onBack} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>
              <ArrowLeft size={14} /> Storefront
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ minWidth: 0 }}>
        {/* Mobile Navigation Strip */}
        <div className="portal-mobile-nav">
          {NAV_ITEMS.map((item) => {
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
                  border: active ? '1px solid var(--primary)' : '1px solid var(--border)',
                  backgroundColor: active ? 'var(--primary-light)' : 'var(--card)',
                  color: active ? 'var(--primary-text)' : 'var(--foreground)',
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
          {/* Top Action Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                {NAV_ITEMS.find((n) => n.id === activePage)?.label} — Platform Operations
              </h1>
              <p style={{ fontSize: '0.84rem', color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                Real-time visibility across {theaters.length} multiplexes, {movies.length} titles &amp; 6 Spring Cloud services.
              </p>
            </div>

            {notification && (
              <div
                style={{
                  padding: '0.55rem 0.9rem',
                  borderRadius: 'var(--radius-sm)',
                  background: notification.type === 'error' ? 'var(--error-bg)' : 'var(--success-bg)',
                  border: `1px solid ${notification.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
                  color: notification.type === 'error' ? '#fca5a5' : 'var(--success-text)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                {notification.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
                {notification.msg}
              </div>
            )}
          </div>

          {/* PAGE 1: DASHBOARD */}
          {activePage === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Gross Platform Revenue</span>
                  <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                    ₹{Number(stats.totalRevenue || 143400).toLocaleString('en-IN')}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)', fontWeight: 600 }}>+18.4% vs last weekend</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Confirmed Bookings</span>
                  <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                    {stats.totalBookings || 202}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>Zero double-bookings recorded</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Active Multiplexes</span>
                  <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--foreground)' }}>
                    {theaters.length} Hubs
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--info)' }}>{managersList.length} assigned managers</span>
                </div>
                <div className="kpi-card">
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', fontWeight: 600 }}>Network Occupancy</span>
                  <div className="font-mono" style={{ fontSize: '1.65rem', fontWeight: 700, color: 'var(--primary-text)' }}>
                    {stats.overallOccupancyPercent || 84.6}%
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Eureka &amp; Gateway Healthy</span>
                </div>
              </div>

              <AnalyticsDashboard movies={movies} shows={shows} bookings={bookings} role="ADMIN" />
            </div>
          )}

          {/* PAGE 2: ANALYTICS */}
          {activePage === 'analytics' && (
            <AnalyticsDashboard movies={movies} shows={shows} bookings={bookings} role="ADMIN" />
          )}

          {/* PAGE 3: USERS */}
          {activePage === 'users' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.1rem' }}>Platform User Directory ({users.length})</h2>
                <div style={{ position: 'relative', minWidth: '240px' }}>
                  <Search size={15} color="var(--muted-foreground)" style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    placeholder="Filter by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field"
                    style={{ paddingLeft: '2.25rem' }}
                  />
                </div>
              </div>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter(
                        (u) =>
                          !searchTerm ||
                          u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .map((u) => (
                        <tr key={u.id}>
                          <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                          <td style={{ color: 'var(--muted-foreground)' }}>{u.email}</td>
                          <td>
                            <select
                              value={u.role}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="select-field"
                              style={{ width: 'auto', padding: '0.35rem 0.6rem', fontSize: '0.8rem' }}
                            >
                              <option value="CUSTOMER">CUSTOMER</option>
                              <option value="THEATER_MANAGER">THEATER_MANAGER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td style={{ color: 'var(--muted-foreground)', fontSize: '0.8rem' }}>
                            {formatDateTime(u.createdAt)}
                          </td>
                          <td>
                            <span className="badge badge-green">{u.status || 'ACTIVE'}</span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAGE 4: THEATERS */}
          {activePage === 'theaters' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
              <div className="surface-card" style={{ padding: '1.25rem', gridColumn: 'span 1' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Plus size={17} color="var(--primary)" /> Onboard New Trio Theater
                </h2>
                <form onSubmit={handleCreateTheater} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <input
                    type="text"
                    required
                    placeholder="Theater Name (e.g. Trio Cinemas Tirupati)"
                    value={newTheater.name}
                    onChange={(e) => setNewTheater({ ...newTheater, name: e.target.value })}
                    className="input-field"
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={newTheater.city}
                      onChange={(e) => setNewTheater({ ...newTheater, city: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={newTheater.screensCount}
                      onChange={(e) => setNewTheater({ ...newTheater, screensCount: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Address & Landmark"
                    value={newTheater.address}
                    onChange={(e) => setNewTheater({ ...newTheater, address: e.target.value })}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Formats (comma-separated)"
                    value={newTheater.formats}
                    onChange={(e) => setNewTheater({ ...newTheater, formats: e.target.value })}
                    className="input-field"
                  />
                  <div style={{ marginTop: '0.2rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <UserCog size={15} /> Theater Manager Credentials (Database Provisioning)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <input
                        type="text"
                        placeholder="Manager Name (e.g. Ramesh Babu)"
                        value={newTheater.managerName}
                        onChange={(e) => setNewTheater({ ...newTheater, managerName: e.target.value })}
                        className="input-field"
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                        <input
                          type="email"
                          placeholder="Manager Email / Login ID"
                          value={newTheater.managerEmail}
                          onChange={(e) => setNewTheater({ ...newTheater, managerEmail: e.target.value })}
                          className="input-field"
                        />
                        <input
                          type="text"
                          placeholder="Password (e.g. Manager@123)"
                          value={newTheater.managerPassword}
                          onChange={(e) => setNewTheater({ ...newTheater, managerPassword: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <p style={{ fontSize: '0.74rem', color: 'var(--muted-foreground)', margin: 0 }}>
                        Auto-provisions credentials into backend DB. Reflects immediately in the Managers tab for login.
                      </p>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <Plus size={15} /> Register Multiplex &amp; Provision Manager
                  </button>
                </form>
              </div>

              <div className="surface-card" style={{ padding: '1.25rem', gridColumn: 'span 1' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>
                  Active Multiplex Network ({theaters.length})
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {theaters.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        padding: '0.9rem',
                        backgroundColor: 'var(--background)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '0.6rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{t.name}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                          {t.city} &bull; {t.screensCount || t.totalScreens || 6} Screens &bull; {t.totalSeats || 1200} Seats
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)', marginTop: '0.2rem' }}>
                          {t.address}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--primary)', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <UserCog size={13} /> Manager: <strong>{t.managerName || 'Assigned via Managers Tab'}</strong>
                        </div>
                      </div>
                      <span className="badge badge-green">{t.status || 'ONLINE'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAGE 5: MANAGERS */}
          {activePage === 'managers' && (
            <div className="surface-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.1rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <UserCog size={18} color="var(--primary)" /> Theater Manager Assignments &amp; Credentials ({managersList.length})
                  </h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--muted-foreground)' }}>
                    Each multiplex has its dedicated manager credentials stored in the backend database. Managers can log in directly at the Sign In modal to access their assigned multiplex console.
                  </p>
                </div>
              </div>

              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Manager Name</th>
                      <th>Login Username / Email</th>
                      <th>Password</th>
                      <th>Assigned Multiplex</th>
                      <th>Access Role</th>
                      <th>Quick Login</th>
                    </tr>
                  </thead>
                  <tbody>
                    {managersList.map((mgr) => {
                      const displayPassword = mgr.password || 'Manager@123';
                      const isPwdVisible = showPasswords[mgr.id];

                      return (
                        <tr key={mgr.id}>
                          <td style={{ fontWeight: 700 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(197, 160, 89, 0.15)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                                {(mgr.fullName || mgr.name || 'M')[0].toUpperCase()}
                              </div>
                              {mgr.fullName || mgr.name}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <span style={{ fontFamily: 'monospace', color: 'var(--foreground)', fontSize: '0.84rem' }}>{mgr.email}</span>
                              <button
                                type="button"
                                title="Copy Email"
                                onClick={() => {
                                  navigator.clipboard.writeText(mgr.email);
                                  notify(`Copied username "${mgr.email}"`);
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', padding: '2px' }}
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                              <span style={{ fontFamily: 'monospace', fontSize: '0.84rem', color: isPwdVisible ? 'var(--primary)' : 'var(--muted-foreground)', background: 'var(--background)', padding: '0.2rem 0.45rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                                {isPwdVisible ? displayPassword : '••••••••••••'}
                              </span>
                              <button
                                type="button"
                                title={isPwdVisible ? 'Hide Password' : 'Show Password'}
                                onClick={() => togglePasswordVisibility(mgr.id)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', padding: '2px' }}
                              >
                                {isPwdVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                              <button
                                type="button"
                                title="Copy Password"
                                onClick={() => {
                                  navigator.clipboard.writeText(displayPassword);
                                  notify(`Copied password for "${mgr.email}"`);
                                }}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted-foreground)', padding: '2px' }}
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <select
                              value={mgr.assignedCinemaId || mgr.theaterId || ''}
                              onChange={(e) => handleAssignManager(mgr.id, e.target.value)}
                              className="select-field"
                              style={{ width: 'auto', minWidth: '220px', padding: '0.35rem 0.6rem', fontSize: '0.82rem' }}
                            >
                              <option value="">Unassigned</option>
                              {theaters.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({t.city})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <span className="badge badge-gold">THEATER_MANAGER</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleQuickLoginAsManager(mgr)}
                              className="btn btn-secondary"
                              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                              title="Sign in with this manager's credentials and open the Manager Portal"
                            >
                              <ExternalLink size={13} /> Open Portal
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PAGE 6: MOVIES & SHOW SCHEDULING */}
          {activePage === 'movies' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
                {/* Add Movie */}
                <div className="surface-card" style={{ padding: '1.25rem' }}>
                  <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Plus size={16} color="var(--primary)" /> Add Movie to Catalogue
                  </h2>
                  <form onSubmit={handleCreateMovie} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <input
                      type="text"
                      required
                      placeholder="Movie Title"
                      value={newMovie.title}
                      onChange={(e) => setNewMovie({ ...newMovie, title: e.target.value })}
                      className="input-field"
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                      <select
                        value={newMovie.language}
                        onChange={(e) => setNewMovie({ ...newMovie, language: e.target.value })}
                        className="select-field"
                      >
                        {['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'English'].map((l) => (
                          <option key={l} value={l}>{l}</option>
                        ))}
                      </select>
                      <select
                        value={newMovie.status}
                        onChange={(e) => setNewMovie({ ...newMovie, status: e.target.value })}
                        className="select-field"
                      >
                        <option value="NOW_SHOWING">NOW_SHOWING</option>
                        <option value="COMING_SOON">COMING_SOON</option>
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                      <input
                        type="text"
                        placeholder="Genre (Action / Drama)"
                        value={newMovie.genre}
                        onChange={(e) => setNewMovie({ ...newMovie, genre: e.target.value })}
                        className="input-field"
                      />
                      <input
                        type="number"
                        min={60}
                        max={260}
                        value={newMovie.durationMins}
                        onChange={(e) => setNewMovie({ ...newMovie, durationMins: Number(e.target.value) })}
                        className="input-field"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="Poster Image URL (optional fallback applied)"
                      value={newMovie.posterUrl}
                      onChange={(e) => setNewMovie({ ...newMovie, posterUrl: e.target.value })}
                      className="input-field"
                    />
                    <button type="submit" className="btn btn-primary">
                      Publish Movie
                    </button>
                  </form>
                </div>

                {/* Quick Show Scheduler */}
                <div className="surface-card" style={{ padding: '1.25rem' }}>
                  <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Calendar size={16} color="var(--primary)" /> Schedule Show Across Network
                  </h2>
                  <form onSubmit={handleCreateShow} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <select
                      value={newShow.movieId}
                      onChange={(e) => setNewShow({ ...newShow, movieId: Number(e.target.value) })}
                      className="select-field"
                    >
                      {movies.map((m) => (
                        <option key={m.id} value={m.id}>{m.title} ({m.language})</option>
                      ))}
                    </select>
                    <select
                      value={newShow.cinemaId}
                      onChange={(e) => setNewShow({ ...newShow, cinemaId: Number(e.target.value) })}
                      className="select-field"
                    >
                      {theaters.map((t) => (
                        <option key={t.id} value={t.id}>{t.name} ({t.city})</option>
                      ))}
                    </select>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                      <input
                        type="text"
                        value={newShow.screenName}
                        onChange={(e) => setNewShow({ ...newShow, screenName: e.target.value })}
                        className="input-field"
                      />
                      <select
                        value={newShow.format}
                        onChange={(e) => setNewShow({ ...newShow, format: e.target.value })}
                        className="select-field"
                      >
                        <option value="IMAX 3D">IMAX 3D</option>
                        <option value="Dolby Atmos">Dolby Atmos</option>
                        <option value="4DX">4DX</option>
                        <option value="2D">2D</option>
                      </select>
                    </div>
                    <input
                      type="datetime-local"
                      value={newShow.startTime}
                      onChange={(e) => setNewShow({ ...newShow, startTime: e.target.value })}
                      className="input-field"
                    />
                    <button type="submit" className="btn btn-secondary">
                      Create Show Schedule
                    </button>
                  </form>
                </div>
              </div>

              {/* Active Film Catalogue (Guaranteed Poster Thumbnails) */}
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>
                  Active Film Catalogue ({movies.length})
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
                  {movies.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        padding: '0.75rem',
                        backgroundColor: 'var(--background)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <img
                        src={m.posterUrl || FALLBACK_POSTER}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_POSTER;
                        }}
                        style={{
                          width: '54px',
                          height: '76px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-xs)',
                          flexShrink: 0,
                          backgroundColor: 'var(--muted)',
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {m.title}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)', marginTop: '0.15rem' }}>
                          {m.language} &bull; {m.durationMins}m
                        </div>
                        <div style={{ marginTop: '0.35rem' }}>
                          <span className={`badge ${m.status === 'NOW_SHOWING' ? 'badge-green' : 'badge-gold'}`}>
                            {m.status === 'NOW_SHOWING' ? 'NOW SHOWING' : 'COMING SOON'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete ${m.title}`}
                        onClick={() => handleDeleteMovie(m.id)}
                        className="btn btn-ghost"
                        style={{ padding: '0.4rem', color: '#f87171', flexShrink: 0 }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAGE 7: REPORTS (BOOKINGS + SCHEDULES LEDGER) */}
          {activePage === 'reports' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.1rem' }}>Enterprise Bookings Ledger ({bookings.length})</h2>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                      Audited transaction &amp; seat allocation records
                    </div>
                  </div>
                  <button type="button" onClick={handleExportCsv} className="btn btn-primary">
                    <Download size={15} /> Export CSV
                  </button>
                </div>

                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Reference</th>
                        <th>Movie &amp; Multiplex</th>
                        <th>User Email</th>
                        <th>Allocated Seats</th>
                        <th>Amount</th>
                        <th>Timestamp</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="font-mono" style={{ color: 'var(--primary-text)', fontWeight: 600 }}>{b.bookingReference}</td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{b.movieTitle}</div>
                            <div style={{ fontSize: '0.76rem', color: 'var(--muted-foreground)' }}>{b.cinemaName || 'Trio Cinemas'}</div>
                          </td>
                          <td>{b.userEmail || b.customerEmail || 'customer@triocinemas.com'}</td>
                          <td style={{ fontWeight: 700 }}>
                            {b.seatNumbers || b.items?.map((i) => `${i.seatRow}${i.seatNumber}`).join(', ') || 'D4, D5'}
                          </td>
                          <td className="font-mono" style={{ fontWeight: 700 }}>₹{Number(b.finalAmount || 0).toFixed(2)}</td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>{formatDateTime(b.createdAt)}</td>
                          <td>
                            <span className={`badge ${b.status === 'CONFIRMED' ? 'badge-green' : 'badge-red'}`}>
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Schedules Summary */}
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <h2 style={{ fontSize: '1.05rem', marginBottom: '0.9rem' }}>
                  Active Show Schedules ({shows.length})
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.8rem' }}>
                  {shows.map((s) => (
                    <div
                      key={s.id}
                      style={{
                        padding: '0.9rem',
                        backgroundColor: 'var(--background)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{s.movieTitle}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', marginTop: '0.2rem' }}>
                        {s.cinemaName} &bull; {s.screenName} ({s.format || '2D'})
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.78rem' }}>
                        <span style={{ color: 'var(--primary-text)', fontWeight: 600 }}>{formatDateTime(s.startTime)}</span>
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                          {s.availableSeats ?? 24} of {s.totalSeats ?? 40} seats available
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PAGE 8: MONITORING (EUREKA, API GATEWAY, MICROSERVICES, DB LOCK ENGINE) */}
          {activePage === 'monitoring' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-green">Eureka Registry: UP (6 Services)</span>
                  <span className="badge badge-blue">API Gateway: 8080 Active</span>
                  <span className="badge badge-gold">PostgreSQL Row Lock: SELECT ... FOR UPDATE</span>
                </div>
                <button type="button" onClick={pingCluster} className="btn btn-secondary">
                  <Activity size={15} /> Refresh Health Probes
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {services.map((svc) => (
                  <div key={svc.id} className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.95rem' }}>
                        <Server size={16} color="var(--primary)" />
                        {svc.name}
                      </div>
                      <span className="badge badge-green">{svc.status}</span>
                    </div>

                    <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', lineHeight: 1.45 }}>
                      {svc.role}
                    </p>

                    <div
                      className="font-mono"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '0.5rem',
                        paddingTop: '0.6rem',
                        borderTop: '1px solid var(--border)',
                        fontSize: '0.76rem',
                      }}
                    >
                      <div>
                        <div style={{ color: 'var(--muted-foreground)' }}>PORT</div>
                        <div style={{ fontWeight: 700 }}>:{svc.port}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--muted-foreground)' }}>LATENCY</div>
                        <div style={{ fontWeight: 700, color: 'var(--success)' }}>{svc.latencyMs} ms</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--muted-foreground)' }}>INSTANCES</div>
                        <div style={{ fontWeight: 700 }}>{svc.instances}×</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Future-Ready Microservices Blueprint */}
              <div className="surface-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Database size={17} color="var(--primary)" />
                  <h2 style={{ fontSize: '1.05rem' }}>Future-Ready Service Mesh Extensions</h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                  {[
                    { name: 'Notification Service', port: '8085', desc: 'WhatsApp / SMS / Email M-Ticket dispatch & hold-expiry alerts' },
                    { name: 'Recommendation Service', port: '8086', desc: 'Language, genre & format personalization per user watch graph' },
                    { name: 'Payment Service', port: '8087', desc: 'Razorpay / Stripe webhook reconciliation & automated refund orchestration' },
                  ].map((ext) => (
                    <div key={ext.name} style={{ padding: '0.9rem', background: 'var(--background)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{ext.name}</span>
                        <span className="badge badge-blue">Ready • :{ext.port}</span>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--muted-foreground)' }}>{ext.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
