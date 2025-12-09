import { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, LinearProgress, List, ListItem, ListItemText, ListItemIcon, Avatar, Chip } from '@mui/material';
import { TrendingUp, EmojiEvents, Timeline, School, Star, Assignment } from '@mui/icons-material';
import { authService } from '../services/authService';

const Estadisticas = () => {
  const [estadisticasGenerales, setEstadisticasGenerales] = useState({
    experienciaTotal: 0,
    misionesCompletadas: 0,
    ejerciciosCompletados: 0,
    rachaActual: 0,
    rachaMaxima: 0,
    nivelActual: 1,
    progresoNivel: 0,
    horasEstudio: 0,
    tasaCompletado: 0,
    ranking: 0,
    totalUsuarios: 0,
    medallasObtenidas: 0,
    totalMedallas: 30,
    contribucionesComunidad: 0,
    objetivosDiarios: {
      ejercicios: { completados: 0, objetivo: 5 },
      misiones: { completados: 0, objetivo: 2 },
      horasEstudio: { completadas: 0, objetivo: 4 }
    }
  });

  useEffect(() => {
    const cargarEstadisticas = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) return;
        const r = await fetch(`/api/users/${currentUser.id}/stats`)
        const j = await r.json()
        const s = j.data || {}
        const experienciaTotal = s.experienciaTotal || 0
        const nivelActual = s.nivel || Math.floor(experienciaTotal / 100) + 1
        const progresoNivel = ((experienciaTotal % 100) / 100) * 100
        setEstadisticasGenerales(prevStats => ({
          ...prevStats,
          experienciaTotal,
          nivelActual,
          progresoNivel,
          misionesCompletadas: s.misionesCompletadas || 0,
          ejerciciosCompletados: s.ejerciciosCompletados || 0,
          rachaActual: s.rachaActual || 0,
          rachaMaxima: s.rachaMaxima || 0,
          horasEstudio: s.horasEstudio || 0,
          objetivosDiarios: {
            ejercicios: { completados: (s.ejerciciosCompletados || 0) % 5, objetivo: 5 },
            misiones: { completados: (s.misionesCompletadas || 0) % 2, objetivo: 2 },
            horasEstudio: { completadas: Math.floor((s.horasEstudio || 0) % 4), objetivo: 4 }
          }
        }))
      } catch (error) {
        console.error('Error al cargar estadísticas:', error);
      }
    };
    cargarEstadisticas();
  }, []);

  // acumular tiempo de estudio cada 60s
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) return;
    const interval = setInterval(async () => {
      try {
        await fetch('/api/progress/study-time', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: currentUser.id, seconds: 60 }) })
        const r = await fetch(`/api/users/${currentUser.id}/stats`)
        const j = await r.json()
        const s = j.data || {}
        setEstadisticasGenerales(prev => ({ ...prev, horasEstudio: s.horasEstudio || prev.horasEstudio }))
      } catch {}
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const [tendencias] = useState([
    { fecha: '2023-12-15', xp: 150 },
    { fecha: '2023-12-16', xp: 200 },
    { fecha: '2023-12-17', xp: 300 },
    { fecha: '2023-12-18', xp: 250 },
    { fecha: '2023-12-19', xp: 400 },
    { fecha: '2023-12-20', xp: 350 },
    { fecha: '2023-12-21', xp: 450 }
  ]);

  const [recomendaciones] = useState([
    {
      titulo: 'Completa ejercicios de POO',
      descripcion: 'Te ayudará a mejorar tu comprensión de conceptos básicos',
      icono: <School className="text-primary" />,
      tipo: 'Ejercicio'
    },
    {
      titulo: 'Mantén tu racha diaria',
      descripcion: 'Estás cerca de tu mejor racha. ¡No la pierdas!',
      icono: <Timeline className="text-success" />,
      tipo: 'Motivación'
    },
    {
      titulo: 'Desbloquea el siguiente nivel',
      descripcion: 'Te faltan 500 XP para subir al siguiente nivel',
      icono: <TrendingUp className="text-secondary" />,
      tipo: 'Progreso'
    }
  ]);

  return (
    <Box className="space-y-6">
      {/* Tarjetas de Estadísticas Principales */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <Paper className="p-4 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar className="bg-primary-light">
                <TrendingUp className="text-primary" />
              </Avatar>
              <div>
                <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                  Nivel {estadisticasGenerales.nivelActual}
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  {estadisticasGenerales.experienciaTotal} XP Total
                </Typography>
              </div>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={estadisticasGenerales.progresoNivel} 
              className="mb-2"
            />
            <Typography variant="body2" className="text-secondary">
              {estadisticasGenerales.progresoNivel}% al siguiente nivel
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper className="p-4 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar className="bg-secondary-light">
                <Assignment className="text-secondary" />
              </Avatar>
              <div>
                <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                  {estadisticasGenerales.misionesCompletadas}
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Misiones Completadas
                </Typography>
              </div>
            </Box>
            <Typography variant="body2" className="text-secondary">
              Tasa de completado: {estadisticasGenerales.tasaCompletado}%
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper className="p-4 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar className="bg-success-light">
                <Timeline className="text-success" />
              </Avatar>
              <div>
                <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                  {estadisticasGenerales.rachaActual} días
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Racha Actual
                </Typography>
              </div>
            </Box>
            <Typography variant="body2" className="text-secondary">
              Mejor racha: {estadisticasGenerales.rachaMaxima} días
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper className="p-4 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar className="bg-primary-light">
                <School className="text-primary" />
              </Avatar>
              <div>
                <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                  {estadisticasGenerales.horasEstudio}h
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Tiempo de Estudio
                </Typography>
              </div>
            </Box>
            <Typography variant="body2" className="text-secondary">
              Esta semana
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Se eliminan ranking, medallas y contribuciones */}

      {/* Objetivos Diarios */}
      <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
        <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
          Objetivos Diarios
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Box className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface)' }}>
              <Box className="flex items-center justify-between mb-2">
                <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                  Ejercicios
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  {estadisticasGenerales.objetivosDiarios.ejercicios.completados}/{estadisticasGenerales.objetivosDiarios.ejercicios.objetivo}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(estadisticasGenerales.objetivosDiarios.ejercicios.completados / estadisticasGenerales.objetivosDiarios.ejercicios.objetivo) * 100}
                style={{ backgroundColor: 'var(--surface-variant)', height: 8, borderRadius: 4 }}
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface)' }}>
              <Box className="flex items-center justify-between mb-2">
                <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                  Misiones
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  {estadisticasGenerales.objetivosDiarios.misiones.completados}/{estadisticasGenerales.objetivosDiarios.misiones.objetivo}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(estadisticasGenerales.objetivosDiarios.misiones.completados / estadisticasGenerales.objetivosDiarios.misiones.objetivo) * 100}
                style={{ backgroundColor: 'var(--surface-variant)', height: 8, borderRadius: 4 }}
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={4}>
            <Box className="p-3 rounded-lg" style={{ backgroundColor: 'var(--surface)' }}>
              <Box className="flex items-center justify-between mb-2">
                <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                  Horas de Estudio
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  {estadisticasGenerales.objetivosDiarios.horasEstudio.completadas}/{estadisticasGenerales.objetivosDiarios.horasEstudio.objetivo}h
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(estadisticasGenerales.objetivosDiarios.horasEstudio.completadas / estadisticasGenerales.objetivosDiarios.horasEstudio.objetivo) * 100}
                style={{ backgroundColor: 'var(--surface-variant)', height: 8, borderRadius: 4 }}
              />
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Gráfico de Tendencias y Recomendaciones */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper className="p-6 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography variant="h6" className="font-semibold mb-6" style={{ color: 'var(--text-on-surface)' }}>
              Tendencia de XP
            </Typography>
            <Box className="h-64 relative">
              {/* Aquí irá el gráfico de tendencias */}
              <div className="absolute inset-0 flex items-end justify-between">
                {tendencias.map((dia, index) => (
                  <div key={index} className="flex flex-col items-center w-1/7">
                    <div 
                      className="w-full bg-primary-light rounded-t"
                      style={{ height: `${(dia.xp / 500) * 100}%` }}
                    />
                    <Typography variant="caption" className="mt-2">
                      {dia.fecha.split('-')[2]}
                    </Typography>
                  </div>
                ))}
              </div>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper className="p-6 card" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Recomendaciones
            </Typography>
            <List>
              {recomendaciones.map((recomendacion, index) => (
                <ListItem key={index} className="hover:bg-primary-light/5 rounded-lg">
                  <ListItemIcon>
                    {recomendacion.icono}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" className="font-medium">
                        {recomendacion.titulo}
                      </Typography>
                    }
                    secondary={
                      <Box className="mt-1">
                        <Typography variant="body2" className="text-secondary mb-1">
                          {recomendacion.descripcion}
                        </Typography>
                        <Chip
                          label={recomendacion.tipo}
                          size="small"
                          className="bg-primary-light/10 text-primary"
                        />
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

export default Estadisticas;
