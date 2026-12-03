import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

interface GuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export const ProtectedRoute: React.FC<GuardProps> = ({ children, allowedRoles }) => {
  const { currentUser, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // If client tries to access admin, redirect to client portal
    if (currentUser.role === 'CLIENT') {
      return <Navigate to="/client-portal" replace />;
    }
    // If admin tries to access client, redirect to studio admin
    return <Navigate to="/studio-admin" replace />;
  }

  return <>{children}</>;
};

export const ClientRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute allowedRoles={['CLIENT', 'SUPER_ADMIN', 'ADMIN', 'MANAGER', 'PHOTOGRAPHER', 'EDITOR']}>
      {children}
    </ProtectedRoute>
  );
};

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'PHOTOGRAPHER', 'EDITOR']}>
      {children}
    </ProtectedRoute>
  );
};
