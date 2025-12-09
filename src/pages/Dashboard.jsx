import { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, LinearProgress, List, ListItem, ListItemText, ListItemIcon, Avatar, Chip, Button, Divider } from '@mui/material';
import { Timeline, TrendingUp, Star, Assignment, EmojiEvents, School, Code, Forum, LocalOffer, Whatshot } from '@mui/icons-material';
import { authService } from '../services/authService';

const Dashboard = () => {
  const [estadisticas, setEstadisticas] = useState({
    experienciaTotal: 0,
    misionesCompletadas: 0,
    ejerciciosCompletados: 0,
    racha: 0,
    nivelActual: 1,
    progresoNivel: 0,
    horasEstudio: 0,
    puntosForo: 0,
    tecnologiasDominadas: [],
    ultimaActividad: '',
    objetivosDiarios: {
      ejercicios: { completados: 0, objetivo: 5 },
      misiones: { completados: 0, objetivo: 2 },
      horasEstudio: { completadas: 0, objetivo: 4 }
    },
    ranking: 0,
    totalUsuarios: 0,
    medallasObtenidas: 0,
    totalMedallas: 0,
    contribucionesComunidad: 0,
    retosSemanalesCompletados: 0
  });

  const [actividadReciente, setActividadReciente] = useState([]);

  useEffect(() => {
    const cargarDatosUsuario = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) return;
        const r = await fetch(`/api/users/${currentUser.id}/stats`)
        const j = await r.json()
        const s = j.data || {}
        const experienciaTotal = s.experienciaTotal || 0
        const nivel = Math.floor(experienciaTotal / 100) + 1
        const progresoNivel = ((experienciaTotal % 100) / 100) * 100
        setEstadisticas(prev => ({
          ...prev,
          experienciaTotal,
          misionesCompletadas: s.misionesCompletadas || 0,
          ejerciciosCompletados: s.ejerciciosCompletados || 0,
          racha: s.rachaActual || 0,
          nivelActual: nivel,
          progresoNivel,
          horasEstudio: s.horasEstudio || 0
        }))

        // Actividad reciente: últimas misiones completadas
        const rm = await fetch(`/api/users/${currentUser.id}/missions`)
        const jm = await rm.json()
        const misiones = (jm.data || []).filter(m => m.completed).sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0,3)
        setActividadReciente(misiones.map(m => ({ tipo: 'mision', titulo: m.mission, resultado: 'Completado', fecha: m.updated_at })))
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
      }
    };
    cargarDatosUsuario();
  }, []);

  // proximasActividades se calcula desde BD (misiones pendientes)

  const [logrosRecientes, setLogrosRecientes] = useState([]);

  useEffect(() => {
    const cargarLogrosRecientes = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) return;

        const achievements = await databaseService.getUserAchievements(currentUser.id);
        const logros = achievements
          .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
          .slice(0, 3)
          .map(achievement => ({
            titulo: achievement.nombre,
            descripcion: achievement.descripcion,
            icono: getIconoLogro(achievement.tipo),
            fecha: achievement.fecha,
            bonusXP: achievement.bonusXP || 100
          }));

        setLogrosRecientes(logros);
      } catch (error) {
        console.error('Error al cargar logros recientes:', error);
      }
    };

    cargarLogrosRecientes();
  }, []);

  const getIconoLogro = (tipo) => {
    switch (tipo) {
      case 'sintaxis':
        return <Star className="text-yellow-500" />;
      case 'racha':
        return <Timeline className="text-green-500" />;
      case 'mision':
        return <School className="text-blue-500" />;
      default:
        return <EmojiEvents className="text-primary" />;
    }
  };

  // La actividad reciente se maneja a través del estado inicial y useEffect

  const objetivosSemana = [
    { titulo: 'Completar ejercicios diarios', progreso: 0, meta: `${estadisticas.ejerciciosCompletados || 0}/5 ejercicios`, tipo: 'ejercicio' },
    { titulo: 'Mantener racha de estudio', progreso: Math.min(100, ((estadisticas.racha || 0) / 7) * 100), meta: `${estadisticas.racha || 0}/7 días`, tipo: 'racha' },
    { titulo: 'Horas de estudio', progreso: Math.min(100, ((estadisticas.horasEstudio || 0) / 4) * 100), meta: `${(estadisticas.horasEstudio || 0).toFixed(1)}/4h`, tipo: 'estudio' }
  ];

  const [eventosProximos] = useState([
    { titulo: 'Entrega de proyecto Bases de datos', fecha: '2025-12-07', tipo: 'entrega', participantes: 0, modalidad: 'Académico' }
  ]);

  const [recomendaciones, setRecomendaciones] = useState([]);

  useEffect(() => {
    const cargarPendientes = async () => {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) return;
      const todas = ['intro-poo','generalidades-poo','poo','objetos','clases','interfaces','herencia','polimorfismo']
      const rm = await fetch(`/api/users/${currentUser.id}/missions`)
      const jm = await rm.json()
      const completadas = new Set((jm.data || []).filter(m => m.completed).map(m => m.mission))
      const pendientes = todas.filter(k => !completadas.has(k))
      setRecomendaciones(pendientes.map(k => ({ titulo: `Misión: ${k}`, descripcion: 'Pendiente por completar', xp: 20, dificultad: 'Principiante' })))
    }
    cargarPendientes()
  }, [])

  return (
    <Box className="space-y-6">
      {/* Tarjetas de Estadísticas */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar style={{ backgroundColor: 'var(--primary-light)' }}>
                <TrendingUp style={{ color: 'var(--primary)' }} />
              </Avatar>
              <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                Nivel {estadisticas.nivelActual}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={estadisticas.progresoNivel} 
              className="mb-2"
              style={{ backgroundColor: 'var(--surface)', '& .MuiLinearProgress-bar': { backgroundColor: 'var(--primary)' } }}
            />
            <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
              {estadisticas.progresoNivel}% completado
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar style={{ backgroundColor: 'var(--secondary-light)' }}>
                <EmojiEvents style={{ color: 'var(--secondary)' }} />
              </Avatar>
              <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                {estadisticas.experienciaTotal} XP
              </Typography>
            </Box>
            <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
              {estadisticas.misionesCompletadas} misiones completadas
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar style={{ backgroundColor: 'var(--success-light)' }}>
                <Timeline style={{ color: 'var(--success)' }} />
              </Avatar>
              <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                Racha: {estadisticas.racha} días
              </Typography>
            </Box>
            <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
              ¡Sigue así para mantener tu racha!
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Box className="flex items-center gap-3 mb-3">
              <Avatar style={{ backgroundColor: 'var(--info-light)' }}>
                <School style={{ color: 'var(--info)' }} />
              </Avatar>
              <Typography variant="h6" className="font-semibold" style={{ color: 'var(--text-on-surface)' }}>
                {estadisticas.misionesCompletadas}
              </Typography>
            </Box>
            <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
              Misiones completadas
            </Typography>
          </Paper>
        </Grid>
      </Grid>



      {/* Objetivos Semanales */}
      <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
        <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
          Objetivos de la Semana
        </Typography>
        <Grid container spacing={3}>
          {objetivosSemana.map((objetivo, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Paper className="p-4" style={{ backgroundColor: 'var(--surface)' }}>
                <Box className="flex items-center gap-2 mb-3">
                  {objetivo.tipo === 'ejercicio' && <Assignment className="text-primary" />}
                  {objetivo.tipo === 'racha' && <Timeline className="text-success" />}
                  {objetivo.tipo === 'foro' && <Forum className="text-secondary" />}
                  <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                    {objetivo.titulo}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={objetivo.progreso}
                  className="mb-2"
                  style={{
                    backgroundColor: 'var(--surface-variant)',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: objetivo.tipo === 'ejercicio' ? 'var(--primary)' :
                                     objetivo.tipo === 'racha' ? 'var(--success)' :
                                     'var(--secondary)'
                    }
                  }}
                />
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  {objetivo.meta}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Eventos Próximos */}
      <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
        <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
          Eventos Próximos
        </Typography>
        <Grid container spacing={3}>
          {eventosProximos.map((evento, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Paper className="p-4" style={{ backgroundColor: 'var(--surface)' }}>
                <Box className="flex items-center justify-between mb-3">
                  <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                    {evento.titulo}
                  </Typography>
                  <Chip
                    label={evento.modalidad}
                    size="small"
                    style={{
                      backgroundColor: evento.modalidad === 'Virtual' ? 'var(--primary-light)' : 'var(--secondary-light)',
                      color: evento.modalidad === 'Virtual' ? 'var(--primary)' : 'var(--secondary)'
                    }}
                  />
                </Box>
                <Box className="flex items-center gap-4">
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    📅 {evento.fecha}
                  </Typography>
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    👥 {evento.participantes} participantes
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Actividad Reciente y Recomendaciones */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Actividad Reciente
            </Typography>
            <List>
              {actividadReciente.map((actividad, index) => (
                <ListItem key={index} className="hover:bg-primary-light/5 rounded-lg">
                  <ListItemIcon>
                    {actividad.tipo === 'ejercicio' && <Assignment className="text-primary" />}
                    {actividad.tipo === 'foro' && <Forum className="text-secondary" />}
                    {actividad.tipo === 'mision' && <School className="text-success" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box className="flex items-center gap-2">
                        <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                          {actividad.titulo}
                        </Typography>
                        <Chip
                          label={actividad.resultado}
                          size="small"
                          style={{
                            backgroundColor: actividad.resultado.includes('Completado') ? 'var(--success-light)' : 'var(--primary-light)',
                            color: actividad.resultado.includes('Completado') ? 'var(--success)' : 'var(--primary)'
                          }}
                        />
                      </Box>
                    }
                    secondary={actividad.fecha}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography variant="h6" className="font-semibold mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Recomendado para ti
            </Typography>
            <List>
              {recomendaciones.map((recomendacion, index) => (
                <ListItem key={index} className="hover:bg-primary-light/5 rounded-lg">
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                        {recomendacion.titulo}
                      </Typography>
                    }
                    secondary={
                      <Box className="mt-1 space-y-2">
                        <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                          {recomendacion.descripcion}
                        </Typography>
                        <Box className="flex gap-2">
                          <Chip
                            label={`${recomendacion.xp} XP`}
                            size="small"
                            icon={<EmojiEvents style={{ fontSize: 16 }} />}
                            style={{
                              backgroundColor: 'var(--primary-light)',
                              color: 'var(--primary)'
                            }}
                          />
                          <Chip
                            label={recomendacion.dificultad}
                            size="small"
                            icon={<Whatshot style={{ fontSize: 16 }} />}
                            style={{
                              backgroundColor: 'var(--secondary-light)',
                              color: 'var(--secondary)'
                            }}
                          />
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Sección de Próximas Actividades (Misiones) eliminada según solicitud */}
      <Grid container spacing={3}>
        {/* Sección de logros eliminada según solicitud */}
      </Grid>
    </Box>
  );
};

export default Dashboard;
