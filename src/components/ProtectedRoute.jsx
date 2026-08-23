import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="text-center text-gray-400 py-10">Loading...</div>;
  return isAuthenticated ? children : <Navigate to="/login" />;
};