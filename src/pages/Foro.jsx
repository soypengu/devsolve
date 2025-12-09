import { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, Avatar, Button, TextField, IconButton, Chip, Menu, MenuItem, CircularProgress, Alert } from '@mui/material';
import { MoreVert, ThumbUp, Comment, AttachFile, Send } from '@mui/icons-material';
import { authService } from '../services/authService';
import { forumApi } from '../services/forumApi';

const Foro = () => {
  const [publicaciones, setPublicaciones] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const cargarPublicaciones = async () => {
      try {
        const rows = await forumApi.getPosts();
        const norm = (rows || []).map(r => ({
          ...r,
          etiquetas: r.etiquetas || [],
          comentarios: r.comentarios || []
        }))
        setPublicaciones(norm);
      } catch (error) {
        setError('Error al cargar las publicaciones');
      } finally {
        setIsLoading(false);
      }
    };
    cargarPublicaciones();
  }, []);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPublicacion, setSelectedPublicacion] = useState(null);
  const [comentarios, setComentarios] = useState({});
  const [nuevaPublicacion, setNuevaPublicacion] = useState({
    titulo: '',
    contenido: '',
    etiquetas: [],
    archivos: []
  });

  const [selectedFiles, setSelectedFiles] = useState([]);

  const handleMenuClick = (event, publicacion) => {
    const usuario = authService.getCurrentUser();
    if (usuario) {
      setAnchorEl(event.currentTarget);
      setSelectedPublicacion(publicacion);
    }
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPublicacion(null);
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(files);
    setNuevaPublicacion(prev => ({
      ...prev,
      archivos: files
    }));
  };

  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handlePublicar = async () => {
    if (!nuevaPublicacion.titulo.trim() || !nuevaPublicacion.contenido.trim()) {
      setErrorMessage('Por favor, completa todos los campos requeridos');
      return;
    }

    const usuario = authService.getCurrentUser();
    if (!usuario) {
      setErrorMessage('Debes iniciar sesión para publicar');
      return;
    }

    const publicacion = {
      userId: usuario.id,
      usuario: usuario?.displayName || 'Usuario Anónimo',
      avatar: usuario?.displayName?.[0] || 'U',
      titulo: nuevaPublicacion.titulo,
      contenido: nuevaPublicacion.contenido,
      etiquetas: nuevaPublicacion.etiquetas,
      archivos: nuevaPublicacion.archivos,
      fecha: new Date().toISOString(),
      likes: 0,
      userLikes: [],
      comentarios: []
    };

    try {
      setIsCreating(true);
      const created = await forumApi.createPost({ userId: usuario.id, title: publicacion.titulo, content: publicacion.contenido, category: 'general' });
      const nuevo = { id: created.id, titulo: publicacion.titulo, contenido: publicacion.contenido, usuario: publicacion.usuario, fecha: created.created_at, likes: 0, comentarios: [] };
      setPublicaciones([nuevo, ...publicaciones]);
      setNuevaPublicacion({ titulo: '', contenido: '', etiquetas: [], archivos: [] });
      setSelectedFiles([]);
      setSuccessMessage('¡Publicación creada exitosamente!');
      setMostrarFormulario(false);
      // Limpiar mensajes después de 3 segundos
      setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error al crear publicación:', error);
      setErrorMessage('Error al crear la publicación. Por favor, intenta de nuevo.');
    } finally {
      setIsCreating(false);
    }
    
  };

  const handleLike = async (publicacionId) => {
    const usuario = authService.getCurrentUser();
    if (!usuario) return;

    const publicacion = publicaciones.find(p => p.id === publicacionId);
    if (!publicacion) return;

    setIsUpdating(true);
    try {
      const res = await forumApi.toggleLike(publicacionId, usuario.id);
      const nuevasPublicaciones = publicaciones.map(p => p.id === publicacionId ? { ...p, likes: res.likes } : p);
      setPublicaciones(nuevasPublicaciones);
    } catch (error) {
      console.error('Error al actualizar likes:', error);
      setError('Error al actualizar los likes');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleComentarioSubmit = async (publicacionId) => {
    if (!comentarios[publicacionId]?.trim()) return;

    const usuario = authService.getCurrentUser();
    if (!usuario) return;

    setIsUpdating(true);
    try {
      const created = await forumApi.addComment(publicacionId, { userId: usuario.id, contenido: comentarios[publicacionId] });
      const nuevasPublicaciones = publicaciones.map(p => p.id === publicacionId ? { ...p, comentarios: [ ...(p.comentarios || []), { id: created.id, usuario: usuario?.displayName || 'Usuario', avatar: usuario?.displayName?.[0] || 'U', contenido: created.contenido, fecha: created.created_at } ] } : p)
      setPublicaciones(nuevasPublicaciones);
    } catch (error) {
      console.error('Error al agregar comentario:', error);
      setError('Error al agregar el comentario');
    } finally {
      setIsUpdating(false);
    }
    setComentarios(prev => ({ ...prev, [publicacionId]: '' }));
  };

  // Menú global para las publicaciones
  const menuGlobal = (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={handleMenuClose}
    >
      {selectedPublicacion && (
        <>
          {authService.getCurrentUser()?.email === 'adminaxel@gmail.com' && (
            <MenuItem onClick={() => {
              const usuario = authService.getCurrentUser();
              const nuevasPublicaciones = publicaciones.filter(p => p.id !== selectedPublicacion.id);
              localStorage.setItem('publicaciones', JSON.stringify(nuevasPublicaciones));
              setPublicaciones(nuevasPublicaciones);
              handleMenuClose();
            }}>
              Eliminar
            </MenuItem>
          )}
          {selectedPublicacion.userId === authService.getCurrentUser()?.id && (
            <MenuItem onClick={() => {
              handleMenuClose();
            }}>
              Editar
            </MenuItem>
          )}
        </>
      )}
    </Menu>
  );

  return (
    <Box className="space-y-6">
      {(error || errorMessage) && (
        <Alert severity="error" className="mb-4">
          {error || errorMessage}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" className="mb-4">
          {successMessage}
        </Alert>
      )}

      {isLoading && !error && (
        <Box display="flex" justifyContent="center">
          <CircularProgress />
        </Box>
      )}

      {/* Botón para mostrar/ocultar formulario */}
      <Button
        variant="contained"
        style={{ backgroundColor: 'var(--primary)' }}
        onClick={() => setMostrarFormulario(!mostrarFormulario)}
        className="mb-4"
      >
        {mostrarFormulario ? 'Ocultar Formulario' : 'Nueva Publicación'}
      </Button>

      {/* Crear Nueva Publicación */}
      {mostrarFormulario && (
        <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
          <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
            Nueva Publicación
          </Typography>
          <Box className="space-y-4">
            <TextField
              fullWidth
              label="Título"
              variant="outlined"
              value={nuevaPublicacion.titulo}
              onChange={(e) => setNuevaPublicacion({ ...nuevaPublicacion, titulo: e.target.value })}
              style={{ backgroundColor: 'var(--surface-container)' }}
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Contenido"
              variant="outlined"
              value={nuevaPublicacion.contenido}
              onChange={(e) => setNuevaPublicacion({ ...nuevaPublicacion, contenido: e.target.value })}
              style={{ backgroundColor: 'var(--surface-container)' }}
            />
            <Box className="flex justify-between items-center">
              <Button
                variant="contained"
                style={{ backgroundColor: 'var(--primary)' }}
                onClick={handlePublicar}
                disabled={isCreating}
              >
                {isCreating ? <CircularProgress size={24} /> : 'Publicar'}
              </Button>
            </Box>
          </Box>
        </Paper>
      )}

      {/* Lista de Publicaciones */}

     {/* Lista de Publicaciones */}
      <Grid container spacing={3}>
        {publicaciones.map((publicacion) => (
          <Grid item xs={12} key={publicacion.id}>
            <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
              <Box className="flex justify-between items-start mb-4">
                <Box className="flex items-center gap-3">
                  <Avatar style={{ backgroundColor: 'var(--primary-light)' }}>
                    {publicacion.avatar}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>
                      {publicacion.usuario}
                    </Typography>
                    <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                      {publicacion.fecha}
                    </Typography>
                  </Box>
                </Box>
                <IconButton onClick={(e) => handleMenuClick(e, publicacion)}>
                  <MoreVert />
                </IconButton>
              </Box>

              <Typography variant="h6" className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
                {publicacion.titulo}
              </Typography>
              <Typography variant="body1" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
                {publicacion.contenido}
              </Typography>

              <Box className="flex gap-2 mb-4">
                {(publicacion.etiquetas || []).map((etiqueta, index) => (
                  <Chip
                    key={index}
                    label={etiqueta}
                    size="small"
                    style={{
                      backgroundColor: 'var(--primary-light)',
                      color: 'var(--text-on-surface)'
                    }}
                  />
                ))}
              </Box>

              <Box className="flex gap-4 mb-4">
              <Button startIcon={<ThumbUp />} onClick={() => handleLike(publicacion.id)} disabled={isUpdating} style={{ color: 'var(--text-secondary)' }}>
                {publicacion.likes || 0} Likes
              </Button>
                <Button
                  startIcon={<Comment />}
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {publicacion.comentarios?.length || 0} Comentarios
                </Button>
              </Box>

              {/* Comentarios */}
              <Box className="space-y-4">
                {publicacion.comentarios?.map((comentario) => (
                  <Box key={comentario.id} className="flex gap-3">
                    <Avatar
                      style={{
                        backgroundColor: 'var(--secondary-light)',
                        width: 32,
                        height: 32
                      }}
                    >
                      {comentario.avatar}
                    </Avatar>
                    <Box className="flex-1">
                      <Box className="flex items-center gap-2">
                        <Typography variant="subtitle2" style={{ color: 'var(--text-on-surface)' }}>
                          {comentario.usuario}
                        </Typography>
                        <Typography variant="caption" style={{ color: 'var(--text-secondary)' }}>
                          {comentario.fecha}
                        </Typography>
                      </Box>
                      <Typography variant="body2" style={{ color: 'var(--text-on-surface)' }}>
                        {comentario.contenido}
                      </Typography>
                    </Box>
                  </Box>
                ))}

                {/* Nuevo Comentario */}
                <Box className="flex gap-3">
                  <Avatar
                    style={{
                      backgroundColor: 'var(--secondary-light)',
                      width: 32,
                      height: 32
                    }}
                  >
                    U
                  </Avatar>
                  <Box className="flex-1 flex gap-2">
                    <TextField
                      fullWidth
                      size="small"
                      placeholder="Escribe un comentario..."
                      value={comentarios[publicacion.id] || ''}
                      onChange={(e) => setComentarios(prev => ({ ...prev, [publicacion.id]: e.target.value }))}
                      style={{ backgroundColor: 'var(--surface-container)' }}
                    />
                    <IconButton
                      onClick={() => handleComentarioSubmit(publicacion.id)}
                      disabled={isUpdating}
                      style={{ color: 'var(--primary)' }}
                    >
                      <Send />
                    </IconButton>
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Foro;
