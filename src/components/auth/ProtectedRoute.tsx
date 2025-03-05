import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { User } from '@/api/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

/**
 * ProtectedRoute component to handle route protection based on authentication status
 * and optional role-based access control.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole = 'user' 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Check if the user has the required role
  const hasRequiredRole = (user: User | null, role: 'admin' | 'user'): boolean => {
    if (!user) return false;
    
    if (role === 'admin') {
      return user.is_superuser;
    }
    
    return true; // Any authenticated user has 'user' role
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        <span className="ml-3">Loading...</span>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check for required role
  if (!hasRequiredRole(user, requiredRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Render the protected component
  return <>{children}</>;
};

export default ProtectedRoute;