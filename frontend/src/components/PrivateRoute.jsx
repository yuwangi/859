import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  // Simple check. Real app should verify token expiry/validity
  return token ? children : <Navigate to="/login" />;
};

export default PrivateRoute;
