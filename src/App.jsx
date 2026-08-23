import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Dashboard from './pages/Dashboard';
import DiscoverPage from './pages/DiscoverPage';
import PropertiesPage from './pages/PropertiesPage';
import TenantsPage from './pages/TenantsPage';
import TenantDetailPage from './pages/TenantDetailPage';
import ApplicationDetail from './pages/ApplicationDetail';
import ApplicationReview from './pages/ApplicationReview';
import LeasesPage from './pages/LeasesPage';
import TenantLeaseDetail from './pages/TenantLeaseDetail';



export const getMyTenancies = () => api.get('/tenants/my/tenancies/');
export const getMyApplications = () => api.get('/tenants/my/applications/');
export const getLease = (id) => api.get(`/rent/leases/${id}/`);


function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
      <Route path="/discover" element={<DiscoverPage />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/tenants" element={<TenantsPage />} />
      <Route path="/tenants/:id" element={<TenantDetailPage />} />
      <Route path="/applications/:id" element={<ApplicationDetail />} />
      <Route path="/applications/:id/review" element={<ApplicationReview />} />
      <Route path="/leases" element={<LeasesPage />} />
      <Route path="/leases/:id" element={<TenantLeaseDetail />} />



    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;