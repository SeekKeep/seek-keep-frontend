import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';
import { login as loginApi, register as registerApi, logout as logoutApi } from '../api/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('access_token'));
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('refresh_token'));

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedAccess = localStorage.getItem('access_token');
    if (storedAccess && storedUser) {
      setUser(JSON.parse(storedUser));
      setAccessToken(storedAccess);
      api.defaults.headers.common.Authorization = `Bearer ${storedAccess}`;
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const response = await loginApi({ username, password });
    const { access, refresh, user } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    setAccessToken(access);
    setRefreshToken(refresh);
    api.defaults.headers.common.Authorization = `Bearer ${access}`;
    return response;
  };

  const register = async (userData) => {
    const response = await registerApi(userData);
    return response;
  };

  const logout = async () => {
    try {
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch (e) {
      // ignore
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      setUser(null);
      setAccessToken(null);
      setRefreshToken(null);
      delete api.defaults.headers.common.Authorization;
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    accessToken,
    refreshToken,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isLandlord: user?.is_landlord || false,
    isTenant: user?.is_tenant || false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};