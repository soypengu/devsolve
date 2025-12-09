import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
} from '@mui/material';
import { School } from '@mui/icons-material';
import { authService } from '../services/authService';

const Auth = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    nivelJava: 'principiante',
    nivelProgramacion: 'principiante'
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setError('');
    setFormData({
      nombre: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!formData.email || !formData.password) {
        setError('Por favor, completa todos los campos requeridos.');
        return;
      }

      if (tabValue === 1) {
        if (!formData.nombre) {
          setError('Por favor, ingresa tu nombre.');
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          setError('Las contraseñas no coinciden.');
          return;
        }

        const user = await authService.register({
          nombre: formData.nombre,
          email: formData.email,
          password: formData.password,
          nivelJava: formData.nivelJava,
          nivelProgramacion: formData.nivelProgramacion
        });

        localStorage.setItem('user', JSON.stringify(user));
        setIsAuthenticated(true);
        navigate(user.rol === 'admin' ? '/admin' : '/dashboard');
      } else {
        const user = await authService.login({
          email: formData.email,
          password: formData.password
        });

        localStorage.setItem('user', JSON.stringify(user));
        setIsAuthenticated(true);
        navigate(user.rol === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (error) {
      setError(error.message || 'Ocurrió un error durante la autenticación.');
      console.error('Error de autenticación:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      className="min-h-screen flex items-center justify-center py-12 px-4"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <Container maxWidth="sm">
        <Box className="text-center mb-8">
          <School style={{ fontSize: 48, color: 'var(--primary)' }} />
          <Typography variant="h4" className="font-bold mt-4" style={{ color: 'var(--text-on-surface)' }}>
            DevSolve
          </Typography>
          <Typography style={{ color: 'var(--text-secondary)' }}>
            Tu plataforma de aprendizaje de programación
          </Typography>
        </Box>

        <Paper
          elevation={3}
          className="p-8"
          style={{ backgroundColor: 'var(--surface-container)' }}
        >
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="fullWidth"
            className="mb-6"
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab label="Iniciar Sesión" />
            <Tab label="Registrarse" />
          </Tabs>

          {error && (
            <Alert severity="error" className="mb-4">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {tabValue === 1 && (
              <TextField
                fullWidth
                label="Nombre completo"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                variant="outlined"
                style={{ backgroundColor: 'var(--surface)' }}
              />
            )}

            <TextField
              fullWidth
              label="Correo electrónico"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              variant="outlined"
              required
              style={{ backgroundColor: 'var(--surface)' }}
            />

            <TextField
              fullWidth
              label="Contraseña"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              variant="outlined"
              required
              style={{ backgroundColor: 'var(--surface)' }}
            />

            {tabValue === 1 && (
              <>
                <TextField
                  fullWidth
                  label="Confirmar contraseña"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  variant="outlined"
                  required
                  style={{ backgroundColor: 'var(--surface)' }}
                />
                <TextField
                  fullWidth
                  select
                  label="Nivel de Programación"
                  name="nivelProgramacion"
                  value={formData.nivelProgramacion}
                  onChange={handleChange}
                  variant="outlined"
                  required
                  style={{ backgroundColor: 'var(--surface)' }}
                  SelectProps={{
                    native: true
                  }}
                >
                  <option value="principiante">Principiante</option>
                  <option value="intermedio">Intermedio</option>
                  <option value="avanzado">Avanzado</option>
                </TextField>
              </>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              style={{ backgroundColor: 'var(--primary)' }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                tabValue === 0 ? 'Iniciar Sesión' : 'Registrarse'
              )}
            </Button>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default Auth;