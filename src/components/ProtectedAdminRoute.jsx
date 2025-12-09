import React from 'react';
import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

const ProtectedAdminRoute = ({ children }) => {
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.rol === 'admin';

  if (!currentUser || !isAdmin) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

export default ProtectedAdminRoute;