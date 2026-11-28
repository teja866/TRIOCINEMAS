import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for injecting JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('trio_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid
      // Only clear if on protected actions
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  getMe: () => api.get('/api/auth/me'),
  logout: () => api.post('/api/auth/logout').catch(() => {}),
};

export const movieApi = {
  getMovies: (params) => api.get('/api/movies', { params }),
  getMovieById: (id) => api.get(`/api/movies/${id}`),
  getNowShowing: () => api.get('/api/movies/now-showing'),
  getComingSoon: () => api.get('/api/movies/coming-soon'),
  searchMovies: (query) => api.get(`/api/movies/search?q=${encodeURIComponent(query)}`),
  createMovie: (data) => api.post('/api/movies', data),
  updateMovie: (id, data) => api.put(`/api/movies/${id}`, data),
  deleteMovie: (id) => api.delete(`/api/movies/${id}`),
};

export const showApi = {
  getCinemas: (params) => api.get('/api/theaters', { params }).catch(() => api.get('/api/cinemas', { params })),
  getCinemaById: (id) => api.get(`/api/theaters/${id}`).catch(() => api.get(`/api/cinemas/${id}`)),
  getCinemaScreens: (id) => api.get(`/api/theaters/${id}/screens`).catch(() => api.get(`/api/cinemas/${id}/screens`)),
  createScreen: (cinemaId, data) => api.post(`/api/theaters/${cinemaId}/screens`, data),
  updateScreen: (screenId, data) => api.put(`/api/theaters/screens/${screenId}`, data),
  getScreenLayout: (screenId) => api.get(`/api/theaters/screens/${screenId}/layout`),
  saveScreenLayout: (screenId, data) => api.put(`/api/theaters/screens/${screenId}/layout`, data),
  createCinema: (data) => api.post('/api/theaters', data),
  updateCinema: (id, data) => api.put(`/api/theaters/${id}`, data),
  deleteCinema: (id) => api.delete(`/api/theaters/${id}`),

  getShows: (params) => api.get('/api/shows', { params }),
  getShowById: (id) => api.get(`/api/shows/${id}`),
  getShowSeats: (id) => api.get(`/api/shows/${id}/seats`),
  createShow: (data) => api.post('/api/shows', data),
  updateShow: (id, data) => api.put(`/api/shows/${id}`, data),
  deleteShow: (id) => api.delete(`/api/shows/${id}`),
};

export const bookingApi = {
  holdSeats: (data) => api.post('/api/bookings/holds', data),
  createBooking: (data) => api.post('/api/bookings', data),
  confirmBooking: (id, data) => api.post(`/api/bookings/${id}/confirm`, data),
  cancelBooking: (id) => api.post(`/api/bookings/${id}/cancel`),
  getMyBookings: () => api.get('/api/bookings/my'),
  getBookingById: (id) => api.get(`/api/bookings/${id}`),
  getDigitalTicket: (id) => api.get(`/api/bookings/${id}/ticket`),
  getAdminStats: () => api.get('/api/bookings/admin/stats'),
  getAllBookings: () => api.get('/api/bookings/admin/all'),
};

export const userApi = {
  getAllUsers: () => api.get('/api/admin/users').catch(() => api.get('/api/users')),
  getManagers: () => api.get('/api/admin/managers'),
  createManager: (data) => api.post('/api/admin/managers', data),
  updateUserRole: (id, role) => api.put(`/api/users/${id}/role`, { role }),
  assignCinema: (id, cinemaId) => api.put(`/api/users/${id}/assign-cinema`, { cinemaId }),
};

export default api;
