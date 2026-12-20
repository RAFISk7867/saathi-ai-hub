import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SaathiAIProcessing } from '../brand/SaathiAIProcessing';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

/**
 * Ensures all healthcare feature modules are only accessible after login or registration.
 * Preserves the destination path so users land right back on the feature they selected.
 */
export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <SaathiAIProcessing
        isLoading
        variant="fullscreen"
        message="Checking your Saathi session..."
        subMessage="Securing your private healthcare workspace"
      />
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
