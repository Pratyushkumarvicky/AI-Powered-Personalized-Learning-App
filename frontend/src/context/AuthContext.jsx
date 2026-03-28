import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('smarttutor_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const { data } = await API.get('/auth/me');
          setUser(data.data);
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    console.log('🔐 Login triggered:', { email });
    try {
      const { data } = await API.post('/auth/login', { email, password });
      console.log('✅ Login API response:', data);
      localStorage.setItem('smarttutor_token', data.data.token);
      localStorage.setItem('smarttutor_user', JSON.stringify(data.data.user));
      setToken(data.data.token);
      setUser(data.data.user);
      return data.data.user;
    } catch (error) {
      console.error('❌ Login API error:', error.response?.data || error.message);
      throw error;
    }
  };

  const register = async (name, email, password, role) => {
    const { data } = await API.post('/auth/register', { name, email, password, role });
    localStorage.setItem('smarttutor_token', data.data.token);
    localStorage.setItem('smarttutor_user', JSON.stringify(data.data.user));
    setToken(data.data.token);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    localStorage.removeItem('smarttutor_token');
    localStorage.removeItem('smarttutor_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('smarttutor_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
