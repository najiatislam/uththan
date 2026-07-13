import axios from 'axios';
import { getToken, clearToken, clearSavedUser } from '../utils/auth';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
});

// Inject Bearer tokens into request headers
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Catch token expiries and redirect to login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearToken();
      clearSavedUser();
      // Redirect to HashRouter login path to avoid 404s on static hosting (like GitHub Pages)
      window.location.hash = '#/login';
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const login = (data: any) => api.post('/auth/login', data);
export const register = (data: any) => api.post('/auth/register', data);
export const getProfile = () => api.get('/auth/me');

// Shikkha
export const getCourses = () => api.get('/shikkha/courses');
export const getCourse  = (id: number) => api.get(`/shikkha/courses/${id}`);
export const enrollCourse = (id: number) => api.post(`/shikkha/courses/${id}/enroll`);
export const updateCourseProgress = (id: number, completedChapters: number) => 
  api.post(`/shikkha/courses/${id}/progress`, { completedChapters });

// Odhikar
export const getRights  = (category?: string, query?: string) => 
  api.get('/odhikar/rights', { params: { category, q: query } });

// Surokkha
export const getPlans   = () => api.get('/surokkha/plans');
export const getActivePlan = () => api.get('/surokkha/active-plan');
export const getClaims   = () => api.get('/surokkha/claims');
export const buyPlan     = (planId: number) => api.post('/surokkha/buy-plan', { planId });
export const submitClaim = (planId: number, amount: string, reason: string) => 
  api.post('/surokkha/claims', { planId, amount, reason });

// Bondhon
export const getMentors = () => api.get('/bondhon/mentors');
export const getMyMentor = () => api.get('/bondhon/my-mentor');
export const matchMentor = (answers: string[]) => api.post('/bondhon/match', { answers });
export const unmatchMentor = () => api.post('/bondhon/unmatch');
export const getChats   = () => api.get('/bondhon/chats');
export const sendChatMessage = (text: string) => api.post('/bondhon/chats', { text });

export default api;
