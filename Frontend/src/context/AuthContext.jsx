import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  const login = async (identifier, password) => {
    try {
      const response = await api.post('/auth/login', { identifier, password });
      const { user: userData, token: jwtToken } = response.data.data;
      
      setUser(userData);
      setToken(jwtToken);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', jwtToken);
      localStorage.setItem('role', userData.role);
      
      toast.success('Logged in successfully');
      return userData;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      // (Optional) Call POST /api/auth/logout
      await api.post('/auth/logout').catch(() => {});
    } finally {
      // Remove user data and JWT token from state and storage
      setUser(null);
      setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      
      // Clear Axios Authorization header
      delete api.defaults.headers.common['Authorization'];
      
      // Show "Logout Successful"
      toast.success('Logout Successful');
      
      // Force redirect and replace history to prevent going back
      window.location.replace('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
