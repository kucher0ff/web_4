// src/components/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';

export const ProtectedRoute = () => {
  const auth = useContext(AuthContext);

  if (auth?.loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
  }

  // Если токена нет - перекидываем на страницу входа
  if (!auth?.token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />; // Рендерим дочерние страницы, если пользователь авторизован
};