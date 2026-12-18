// src/pages/RegisterPage.tsx
import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Box, TextField, Button, Typography, Paper, Alert } from '@mui/material';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const auth = useContext(AuthContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', { email, password });
      auth?.login(res.data.token, res.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка при регистрации');
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <Paper sx={{ p: 4, width: 400 }}>
        <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>Регистрация</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <TextField label="Email" fullWidth margin="normal" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label="Пароль (мин. 6 символов)" type="password" fullWidth margin="normal" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Button type="submit" variant="contained" fullWidth sx={{ mt: 3, mb: 2 }}>Создать аккаунт</Button>
        </form>
        <Typography sx={{ textAlign: 'center' }}>
  Уже есть аккаунт? <Link to="/login">Войти</Link>
</Typography>
      </Paper>
    </Box>
  );
};