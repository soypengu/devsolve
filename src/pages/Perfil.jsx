import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Grid, Paper, Typography, Avatar, Button, Chip, LinearProgress, List, ListItem, ListItemText, ListItemAvatar, Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton, Alert } from '@mui/material';
import { Person, EmojiEvents, Timeline, School, Star, Edit, Close, AddCircleOutline } from '@mui/icons-material';
import { authService } from '../services/authService';
import { databaseService } from '../services/databaseService';

const Perfil = () => {
  const navigate = useNavigate();
  const [openDialog, setOpenDialog] = useState(false);
  const [newTech, setNewTech] = useState('');
  const [usuario, setUsuario] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const cargarDatosUsuario = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) {
          navigate('/auth');
          return;
        }

        // Inicializar la base de datos si es necesario
        await databaseService.ensureInitialized();

        // Obtener datos del usuario en paralelo
        const [userProgress, userProfile] = await Promise.all([
          databaseService.getUserProgress(currentUser.id),
          databaseService.get('users', currentUser.id)
        ]);

        if (!isMounted) return;

        if (!userProgress || !userProfile) {
          throw new Error('No se pudieron cargar los datos del usuario');
        }

        setUsuario({
          nombre: currentUser.nombre,
          nivel: Math.floor((userProgress.experienciaTotal || 0) / 500) + 1,
          experiencia: userProgress.experienciaTotal || 0,
          experienciaParaSiguienteNivel: (Math.floor((userProgress.experienciaTotal || 0) / 500) + 1) * 500,
          racha: userProgress.racha || 0,
          logrosDesbloqueados: userProgress.logrosDesbloqueados || 0,
          totalLogros: 30,
          horasEstudio: userProgress.horasEstudio || 0,
          misionesCompletadas: userProgress.misionesCompletadas || 0,
          ejerciciosCompletados: userProgress.ejerciciosCompletados || 0,
          contribucionesForo: userProgress.contribucionesForo || 0,
          fechaUnion: currentUser.fechaRegistro || new Date().toLocaleDateString(),
          tecnologiasPrincipales: userProfile.tecnologiasPrincipales || [],
          ultimosLogros: userProfile.ultimosLogros || []
        });
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        if (isMounted) {
          setError('Error al cargar los datos del usuario. Por favor, intenta de nuevo más tarde.');
        }
      }
    };

    cargarDatosUsuario();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  if (error) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <Alert severity="error" style={{ backgroundColor: 'var(--error-container)', color: 'var(--on-error-container)' }}>
          {error}
        </Alert>
      </Box>
    );
  }

  if (!usuario) {
    return (
      <Box className="flex justify-center items-center h-screen">
        <Box className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4" 
               style={{ borderColor: 'var(--primary)' }}></div>
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Cargando perfil...
          </Typography>
        </Box>
      </Box>
    );
  }

  const handleImageUpload = async (file) => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser || !file) return;

      const formData = new FormData();
      formData.append('image', file);

      await databaseService.updateUserAvatar(currentUser.id, formData);
      // Actualizar el estado local con la nueva imagen
      setUsuario(prev => ({
        ...prev,
        avatarUrl: URL.createObjectURL(file)
      }));
    } catch (error) {
      console.error('Error al subir la imagen:', error);
    }
  };

  return (
    <Box className="space-y-6">
      {/* Encabezado del Perfil */}
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <Grid container spacing={4} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box className="flex items-center gap-4">
              <Avatar
                sx={{ width: 100, height: 100 }}
                style={{ backgroundColor: 'var(--primary)' }}
              >
                <Person sx={{ fontSize: 60 }} />
              </Avatar>
              <Box>
                <Typography variant="h4" style={{ color: 'var(--text-on-surface)' }}>
                  {usuario.nombre}
                </Typography>
                <Typography variant="subtitle1" style={{ color: 'var(--text-secondary)' }}>
                  Miembro desde {usuario.fechaUnion}
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<Edit />}
                  className="mt-2"
                  style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}
                  onClick={() => setOpenDialog(true)}
                >
                  Editar Perfil
                </Button>
              </Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box className="flex flex-wrap gap-2 justify-start md:justify-end">
              {usuario.tecnologiasPrincipales.map((tech, index) => (
                <Chip
                  key={index}
                  label={tech}
                  style={{
                    backgroundColor: 'var(--surface-container)',
                    color: 'var(--text-on-surface)'
                  }}
                />
              ))}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Estadísticas */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
            <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Progreso
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box className="mb-4">
                  <Box className="flex justify-between mb-2">
                    <Typography style={{ color: 'var(--text-on-surface)' }}>
                      Nivel {usuario.nivel}
                    </Typography>
                    <Typography style={{ color: 'var(--text-secondary)' }}>
                      {usuario.experiencia} / {usuario.experienciaParaSiguienteNivel} XP
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(usuario.experiencia / usuario.experienciaParaSiguienteNivel) * 100}
                    className="h-2 rounded-full"
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box className="text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <EmojiEvents style={{ color: 'var(--primary)', fontSize: 40 }} className="mb-2" />
                  <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
                    {usuario.logrosDesbloqueados}/{usuario.totalLogros}
                  </Typography>
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    Logros
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box className="text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <Timeline style={{ color: 'var(--primary)', fontSize: 40 }} className="mb-2" />
                  <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
                    {usuario.racha} días
                  </Typography>
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    Racha actual
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box className="text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <School style={{ color: 'var(--primary)', fontSize: 40 }} className="mb-2" />
                  <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
                    {usuario.misionesCompletadas}
                  </Typography>
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    Misiones
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Box className="text-center p-3 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
                  <Star style={{ color: 'var(--primary)', fontSize: 40 }} className="mb-2" />
                  <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
                    {usuario.ejerciciosCompletados}
                  </Typography>
                  <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                    Ejercicios
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Últimos Logros */}
        <Grid item xs={12} md={4}>
          <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
            <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Últimos Logros
            </Typography>
            <List>
              {usuario.ultimosLogros.map((logro) => (
                <ListItem key={logro.id} className="rounded-lg hover:bg-surface-container">
                  <ListItemAvatar>
                    <Avatar style={{ backgroundColor: 'var(--surface-container)' }}>
                      {logro.icono}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                        {logro.titulo}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                        {logro.descripcion}
                        <br />
                        {logro.fecha}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
      {/* Diálogo de Edición de Perfil */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Typography variant="h6">Editar Perfil</Typography>
            <IconButton onClick={() => setOpenDialog(false)}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent style={{ backgroundColor: 'var(--surface)', paddingTop: '20px' }}>
          <Box className="space-y-4">
            <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
              Nombre de usuario: {usuario.nombre} (no editable)
            </Typography>
            
            <Box>
              <Typography variant="subtitle2" style={{ color: 'var(--text-on-surface)', marginBottom: '8px' }}>
                Tecnologías Principales
              </Typography>
              <Box className="flex flex-wrap gap-2 mb-2">
                {usuario.tecnologiasPrincipales.map((tech, index) => (
                  <Chip
                    key={index}
                    label={tech}
                    onDelete={() => {
                      const newTechs = usuario.tecnologiasPrincipales.filter((_, i) => i !== index);
                      setUsuario({ ...usuario, tecnologiasPrincipales: newTechs });
                    }}
                    style={{
                      backgroundColor: 'var(--surface-container)',
                      color: 'var(--text-on-surface)'
                    }}
                  />
                ))}
              </Box>
              <Box className="flex gap-2">
                <TextField
                  size="small"
                  placeholder="Nueva tecnología"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  style={{ backgroundColor: 'var(--surface-container)' }}
                />
                <IconButton
                  onClick={() => {
                    if (newTech.trim() && !usuario.tecnologiasPrincipales.includes(newTech.trim())) {
                      setUsuario({
                        ...usuario,
                        tecnologiasPrincipales: [...usuario.tecnologiasPrincipales, newTech.trim()]
                      });
                      setNewTech('');
                    }
                  }}
                  style={{ color: 'var(--primary)' }}
                >
                  <AddCircleOutline />
                </IconButton>
              </Box>
            </Box>

            <Box>
              <Typography variant="subtitle2" style={{ color: 'var(--text-on-surface)', marginBottom: '8px' }}>
                Imagen de Perfil
              </Typography>
              <Button
                variant="outlined"
                component="label"
                startIcon={<Edit />}
                style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}
              >
                Cambiar Imagen
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => {
                    // Aquí se implementará la lógica para subir la imagen
                    console.log('Archivo seleccionado:', e.target.files[0]);
                  }}
                />
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions style={{ backgroundColor: 'var(--surface)', padding: '16px' }}>
          <Button
            onClick={() => setOpenDialog(false)}
            style={{ color: 'var(--text-secondary)' }}
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={async () => {
              try {
                // Aquí se implementará la lógica para guardar los cambios
                const currentUser = authService.getCurrentUser();
                if (currentUser) {
                  await databaseService.updateUserProfile(currentUser.id, {
                    tecnologiasPrincipales: usuario.tecnologiasPrincipales
                  });
                }
                setOpenDialog(false);
              } catch (error) {
                console.error('Error al guardar los cambios:', error);
              }
            }}
            style={{ backgroundColor: 'var(--primary)', color: 'var(--text-on-surface)' }}
          >
            Guardar Cambios
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Perfil;