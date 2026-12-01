import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

const FullScreenLoader = ({ color = 'text-cyan-400' }) => (
  <div className="min-h-screen bg-[#030712] flex items-center justify-center">
    <Loader2 size={40} className={`animate-spin ${color}`} />
  </div>
);

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader />;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
};

export const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader color="text-indigo-400" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'admin' && user.role !== 'superadmin') {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export const SuperAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <FullScreenLoader color="text-rose-500" />;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role !== 'superadmin') {
    return <Navigate to={user.role === 'admin' ? '/studio' : '/dashboard'} replace />;
  }
  return children;
};