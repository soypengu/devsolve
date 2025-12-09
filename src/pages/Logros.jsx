import { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Avatar, List, ListItem, ListItemAvatar, ListItemText, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { EmojiEvents, Star, Timeline, School, Code } from '@mui/icons-material';
import { authService } from '../services/authService';
import { databaseService } from '../services/databaseService';

const Logros = () => {
  const [logros, setLogros] = useState([]);
  const [rankingGlobal, setRankingGlobal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) return;

      // Obtener logros del usuario
      const achievements = await databaseService.getUserAchievements(currentUser.id);
      if (achievements && achievements.length > 0) {
        setLogros(achievements);
      } else {
        // Si no tiene logros, mostrar el logro de primer inicio de sesión
        setLogros([{
          id: 'first-login',
          nombre: 'Primer Inicio de Sesión',
          descripcion: '¡Bienvenido a DevSolve! Has dado el primer paso en tu viaje de aprendizaje.',
          tipo: 'general',
          fecha: currentUser.fechaRegistro,
          icono: <Star />,
          bonusXP: 100
        }]);
      }

      // Obtener ranking global (top 3 usuarios por experiencia)
      const allUsers = await databaseService.getAll('users');
      const usersProgress = await Promise.all(
        allUsers.map(async (user) => {
          const progress = await databaseService.getUserProgress(user.id);
          return {
            nombre: user.nombre,
            experiencia: progress ? progress.experienciaTotal : 0,
            nivel: progress ? Math.floor(progress.experienciaTotal / 500) + 1 : 1
          };
        })
      );

      const top3Users = usersProgress
        .sort((a, b) => b.experiencia - a.experiencia)
        .slice(0, 3);

      setRankingGlobal(top3Users);
      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setError('Error al cargar los datos. Por favor, intenta de nuevo más tarde.');
      setLoading(false);
    }
  };

  cargarDatos();
}, []);

const getIconoLogro = (tipo) => {
  switch (tipo) {
    case 'general':
      return <Star style={{ color: 'var(--primary)' }} />;
    case 'racha':
      return <Timeline style={{ color: 'var(--primary)' }} />;
    case 'mision':
      return <School style={{ color: 'var(--primary)' }} />;
    case 'codigo':
      return <Code style={{ color: 'var(--primary)' }} />;
    default:
      return <EmojiEvents style={{ color: 'var(--primary)' }} />;
  }
};

if (loading) {
  return (
    <Box className="flex justify-center items-center h-screen">
      <Box className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4" 
             style={{ borderColor: 'var(--primary)' }}></div>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
          Cargando logros...
        </Typography>
      </Box>
    </Box>
  );
}

if (error) {
  return (
    <Box className="flex justify-center items-center h-screen">
      <Typography variant="h6" style={{ color: 'var(--error)' }}>
        {error}
      </Typography>
    </Box>
  );
}

return (
  <Box className="container mx-auto py-8 px-4">
    <Grid container spacing={4}>
      {/* Sección de Amigos (Próximamente) */}
      <Grid item xs={12}>
        <Paper 
          className="p-6 rounded-xl relative overflow-hidden" 
          style={{ 
            backgroundColor: 'var(--surface)', 
            opacity: '0.8' 
          }}
        >
          <Box 
            className="absolute inset-0 flex items-center justify-center" 
            style={{ 
              backgroundColor: 'rgba(0, 0, 0, 0.1)', 
              backdropFilter: 'blur(4px)' 
            }}
          >
            <Typography 
              variant="h5" 
              className="font-bold text-center" 
              style={{ color: 'var(--text-on-surface)' }}
            >
              ¡Próximamente! Sistema de Amigos
            </Typography>
          </Box>
          <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
            Amigos
          </Typography>
          <Typography variant="body1" style={{ color: 'var(--text-secondary)' }}>
            Pronto podrás conectar con otros desarrolladores, compartir logros y competir en desafíos juntos.
          </Typography>
        </Paper>
      </Grid>
      {/* Tabla de Clasificación */}
      <Grid item xs={12} md={4}>
        <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
          <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
            Tabla de Clasificación Global
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell style={{ color: 'var(--text-on-surface)' }}>Posición</TableCell>
                  <TableCell style={{ color: 'var(--text-on-surface)' }}>Usuario</TableCell>
                  <TableCell style={{ color: 'var(--text-on-surface)' }}>Nivel</TableCell>
                  <TableCell style={{ color: 'var(--text-on-surface)' }}>XP</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rankingGlobal.map((usuario, index) => (
                  <TableRow key={index}>
                    <TableCell style={{ color: 'var(--text-on-surface)' }}>
                      {index + 1}º
                    </TableCell>
                    <TableCell style={{ color: 'var(--text-on-surface)' }}>
                      {usuario.nombre}
                    </TableCell>
                    <TableCell style={{ color: 'var(--text-on-surface)' }}>
                      {usuario.nivel}
                    </TableCell>
                    <TableCell style={{ color: 'var(--text-on-surface)' }}>
                      {usuario.experiencia}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Grid>

      {/* Lista de Logros */}
      <Grid item xs={12} md={8}>
        <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
          <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
            Tus Logros
          </Typography>
          <List>
            {logros.map((logro) => (
              <ListItem key={logro.id} className="rounded-lg hover:bg-surface-container mb-2">
                <ListItemAvatar>
                  <Avatar style={{ backgroundColor: 'var(--surface-container)' }}>
                    {getIconoLogro(logro.tipo)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                      {logro.nombre}
                    </Typography>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                        {logro.descripcion}
                      </Typography>
                      <Typography variant="caption" style={{ color: 'var(--text-secondary)' }}>
                        Conseguido el {new Date(logro.fecha).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" className="block" style={{ color: 'var(--primary)' }}>
                        +{logro.bonusXP} XP
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>
    </Grid>
  </Box>
);
};

export default Logros;