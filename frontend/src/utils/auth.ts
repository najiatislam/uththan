export const getToken = () => localStorage.getItem('uththan_token');
export const setToken = (t: string) => localStorage.setItem('uththan_token', t);
export const clearToken = () => localStorage.removeItem('uththan_token');

export interface UserSession {
  id: string;
  name: string;
  phone: string;
  role: 'student' | 'mentor' | 'admin';
}

export const getSavedUser = (): UserSession | null => {
  const data = localStorage.getItem('uththan_user');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const setSavedUser = (user: UserSession) => {
  localStorage.setItem('uththan_user', JSON.stringify(user));
};

export const clearSavedUser = () => {
  localStorage.removeItem('uththan_user');
};
