import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  TextField,
  Box,
  Tab,
  Tabs,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress
} from '@mui/material';
import { Edit, Delete, Add, Search, Refresh } from '@mui/icons-material';
import { authService } from '../services/authService';
import { adminApi } from '../services/adminApi';
import { databaseService } from '../services/databaseService';
import { useForumQueries } from '../hooks/useForumQuery';
import { forumService } from '../services/forumService';
import AdminMissionTester from '../components/AdminMissionTester';

const AdminPanel = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  
  // Estados para cada tabla
  const [usuarios, setUsuarios] = useState([]);
  const [actividades, setActividades] = useState([]);
  const [logros, setLogros] = useState([]);
  const [estadisticas, setEstadisticas] = useState([]);
  const [publicaciones, setPublicaciones] = useState([]);

  const { eliminarPublicacion } = useForumQueries();

  useEffect(() => {
    cargarDatos();
  }, [tabValue]);

  const cargarPublicaciones = async () => {
    try {
      const publicacionesData = await adminApi.getForumPosts();
      setPublicaciones(publicacionesData || []);
    } catch (error) {
      console.error('Error al cargar publicaciones:', error);
      setError('Error al cargar publicaciones: ' + error.message);
    }
  };

  const cargarDatosCompletos = async () => {
    const users = await authService.getUsers();
    const usersWithProgress = await Promise.all(
      users.map(async (user) => {
        const progress = await databaseService.getUserProgress(user.id);
        return {
          ...user,
          ...progress
        };
      })
    );
    return usersWithProgress;
  };

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const currentUser = authService.getCurrentUser();
      let data;
      switch (tabValue) {
        case 0: // Usuarios
          if (currentUser?.rol === 'admin') {
            data = await adminApi.getUsers();
          } else {
            data = await cargarDatosCompletos();
          }
          setUsuarios(data);
          break;
        case 1: // Publicaciones
          await cargarPublicaciones();
          break;
        case 2: // Actividades
          data = await adminApi.getActivities();
          setActividades(data);
          break;
        case 3: // Logros
          data = await adminApi.getAchievements();
          setLogros(data);
          break;
        case 4: // Estadísticas (solo tabla)
          data = await adminApi.getStatistics();
          setEstadisticas(data);
          break;
      }
    } catch (error) {
      try {
        const currentUser = authService.getCurrentUser();
        let data;
        switch (tabValue) {
          case 0:
            data = await cargarDatosCompletos();
            setUsuarios(data);
            break;
          case 4:
            data = await authService.getStatistics();
            setEstadisticas(data);
            break;
          default:
            break;
        }
        setError('');
      } catch (e2) {
        setError('Error al cargar los datos: ' + (error.message || 'Error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
    setSearchTerm('');
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este elemento?')) return;
    
    setLoading(true);
    try {
      switch (tabValue) {
        case 0:
          await adminApi.deleteUser(id);
          break;
        case 1:
          const usuario = authService.getCurrentUser();
          await forumService.deletePost(id, usuario?.id);
          setPublicaciones(prev => (Array.isArray(prev) ? prev.filter(p => p.id !== id) : prev));
          await cargarPublicaciones();
          break;
        case 2:
          await adminApi.deleteActivity(id);
          break;
        case 3:
          await adminApi.deleteAchievement(id);
          break;
        case 4:
          break;
      }
      await cargarDatos();
    } catch (error) {
      setError('Error al eliminar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (formData) => {
    setLoading(true);
    try {
      if (selectedItem && !selectedItem.isNew) {
        // Actualizar existente
        switch (tabValue) {
          case 0:
            await adminApi.updateUser(selectedItem.id, formData);
            break;
          case 1:
            // publicaciones gestionadas en foro, omitimos
            break;
          case 2:
            await adminApi.updateActivity(selectedItem.id, formData);
            break;
          case 3:
            await adminApi.updateAchievement(selectedItem.id, formData);
            break;
        }
      } else {
        // Crear nuevo
        switch (tabValue) {
          case 0:
            await adminApi.createUser(formData);
            break;
          case 1:
            // publicaciones gestionadas en foro, omitimos
            break;
          case 2:
            await adminApi.createActivity(formData);
            break;
          case 3:
            await adminApi.createAchievement(formData);
            break;
          case 4:
            if (selectedItem?.tipo && String(selectedItem.tipo).startsWith('mision_')) {
              const missionKey = String(selectedItem.tipo).replace('mision_', '')
              await adminApi.updateMissionFlag(selectedItem.user_id || 0, missionKey, !!selectedItem.completed)
            } else {
              await adminApi.updateStats(selectedItem?.user_id || selectedItem?.id || 0, formData)
            }
            break;
        }
      }
      setOpenDialog(false);
      await cargarDatos();
    } catch (error) {
      setError('Error al guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderTable = () => {
    let data = [];
    let columns = [];

    switch (tabValue) {
      case 0: // Usuarios
        data = usuarios;
        columns = [
          'ID',
          'Nombre',
          'Email',
          'Rol',
          'Nivel Java',
          'Nivel Programación',
          'Experiencia',
          'Racha',
          'Ejercicios',
          'Misiones',
          'Premium',
          'Último Acceso',
          'Acciones'
        ];
        break;
      case 1: // Publicaciones del Foro
        data = publicaciones;
        columns = [
          'ID',
          'Título',
          'Autor',
          'Fecha',
          'Likes',
          'Comentarios',
          'Acciones'
        ];
        break;
      case 2: // Actividades
        data = actividades;
        columns = ['ID', 'Título', 'Tipo', 'Dificultad', 'XP', 'Acciones'];
        break;
      case 3: // Logros
        data = logros;
        columns = ['ID', 'Título', 'Descripción', 'XP', 'Acciones'];
        break;
      case 4: // Estadísticas
        data = estadisticas;
        columns = ['ID', 'Usuario', 'Tipo', 'Valor', 'Fecha'];
        break;
    }

    // Filtrar datos según término de búsqueda
    const filteredData = data.filter(item =>
      Object.values(item).some(value =>
        value.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column}>{column}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
          {filteredData
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((item) => (
              <TableRow key={item.id}>
                  {tabValue === 0 && (
                    <>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.displayName}</TableCell>
                      <TableCell>{item.email}</TableCell>
                      <TableCell>{item.rol || 'usuario'}</TableCell>
                      <TableCell>{item.nivelJava ?? '-'}</TableCell>
                      <TableCell>{item.nivelProgramacion ?? item.nivel ?? '-'}</TableCell>
                      <TableCell>{item.experiencia ?? '-'}</TableCell>
                      <TableCell>{item.racha ?? '-'}</TableCell>
                      <TableCell>{item.ejercicios ?? '-'}</TableCell>
                      <TableCell>{item.misiones ?? '-'}</TableCell>
                      <TableCell>{item.premium ? 'Sí' : 'No'}</TableCell>
                      <TableCell>{item.ultimoAcceso ? new Date(item.ultimoAcceso).toLocaleString() : '-'}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleEdit(item)} title="Editar usuario" color="primary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(item.id)} title="Eliminar usuario" color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </>
                  )}
                  {tabValue === 1 && (
                    <>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.titulo}</TableCell>
                      <TableCell>{item.usuario}</TableCell>
                      <TableCell>{new Date(item.fecha).toLocaleDateString()}</TableCell>
                      <TableCell>{item.likes || 0}</TableCell>
                      <TableCell>{item.comentarios?.length || 0}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleDelete(item.id)}>
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </>
                  )}
                  {tabValue === 2 && (
                    <>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.titulo}</TableCell>
                      <TableCell>{item.tipo || '-'}</TableCell>
                      <TableCell>{item.dificultad || '-'}</TableCell>
                      <TableCell>{item.xp ?? 0}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleEdit(item)} title="Editar actividad" color="primary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(item.id)} title="Eliminar actividad" color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </>
                  )}
                  {tabValue === 3 && (
                    <>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.nombre}</TableCell>
                      <TableCell>{item.descripcion || '-'}</TableCell>
                      <TableCell>{item.xp_recompensa ?? 0}</TableCell>
                      <TableCell>
                        <IconButton onClick={() => handleEdit(item)} title="Editar logro" color="primary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDelete(item.id)} title="Eliminar logro" color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </>
                  )}
                  {tabValue === 4 && (
                    <>
                      <TableCell>{item.id}</TableCell>
                      <TableCell>{item.usuario}</TableCell>
                      <TableCell>{item.tipo}</TableCell>
                      <TableCell>{item.valor}</TableCell>
                      <TableCell>{item.fecha}</TableCell>
                    </>
                  )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    );
  };

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom style={{ color: 'var(--text-on-surface)' }}>
        Panel de Administración
      </Typography>

      {error && (
        <Alert severity="error" className="mb-4">
          {error}
        </Alert>
      )}

      <Paper className="p-4 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
        <Box className="flex justify-between items-center mb-4">
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Usuarios" />
            <Tab label="Publicaciones" />
            <Tab label="Actividades" />
            <Tab label="Logros" />
            <Tab label="Estadísticas" />
          </Tabs>

          <Box className="flex gap-2">
            <TextField
              size="small"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={handleSearch}
              InputProps={{
                startAdornment: <Search />,
              }}
            />
            {tabValue === 0 && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => {
                  setSelectedItem({ isNew: true, nombre: '', email: '', password: '', rol: 'usuario' });
                  setOpenDialog(true);
                }}
                style={{ backgroundColor: 'var(--primary)' }}
              >
                Agregar
              </Button>
            )}
            <IconButton onClick={cargarDatos} disabled={loading}>
              <Refresh />
            </IconButton>
          </Box>
        </Box>

        {loading ? (
          <Box className="flex justify-center p-4">
            <CircularProgress />
          </Box>
        ) : (
          tabValue === 4 ? (
            <Box>
              {renderTable()}
            </Box>
          ) : (
            <Box>
              {tabValue === 2 && authService.getCurrentUser()?.rol === 'admin' && (
                <AdminMissionTester />
              )}
              {renderTable()}
            </Box>
          )
        )}
      </Paper>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>
          {selectedItem && !selectedItem.isNew ? 'Editar' : 'Agregar'} {tabValue === 0 ? 'Usuario' :
            tabValue === 2 ? 'Actividad' :
            tabValue === 3 ? 'Logro' : 'Estadística'}
        </DialogTitle>
        <DialogContent>
          {tabValue === 0 && (
            <Box className="space-y-2">
              <TextField label="Nombre" fullWidth defaultValue={selectedItem?.nombre || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), nombre: e.target.value }))} />
              <TextField label="Email" fullWidth defaultValue={selectedItem?.email || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), email: e.target.value }))} />
              {selectedItem?.isNew && (<TextField label="Password" type="password" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), password: e.target.value }))} />)}
              <TextField label="Rol (usuario/admin)" fullWidth defaultValue={selectedItem?.rol || 'usuario'} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), rol: e.target.value }))} />
            </Box>
          )}
          {tabValue === 2 && (
            <Box className="space-y-2">
              <TextField label="Título" fullWidth defaultValue={selectedItem?.titulo || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), titulo: e.target.value }))} />
              <TextField label="Tipo" fullWidth defaultValue={selectedItem?.tipo || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), tipo: e.target.value }))} />
              <TextField label="Dificultad" fullWidth defaultValue={selectedItem?.dificultad || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), dificultad: e.target.value }))} />
              <TextField label="XP" type="number" fullWidth defaultValue={selectedItem?.xp || 0} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), xp: Number(e.target.value) }))} />
            </Box>
          )}
          {tabValue === 3 && (
            <Box className="space-y-2">
              <TextField label="Nombre" fullWidth defaultValue={selectedItem?.nombre || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), nombre: e.target.value }))} />
              <TextField label="Descripción" fullWidth multiline defaultValue={selectedItem?.descripcion || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), descripcion: e.target.value }))} />
              <TextField label="Icono" fullWidth defaultValue={selectedItem?.icono || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), icono: e.target.value }))} />
              <TextField label="XP recompensa" type="number" fullWidth defaultValue={selectedItem?.xp_recompensa || 0} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), xp_recompensa: Number(e.target.value) }))} />
              <TextField label="Nivel requerido" type="number" fullWidth defaultValue={selectedItem?.nivel_requerido || 1} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), nivel_requerido: Number(e.target.value) }))} />
            </Box>
          )}
          {tabValue === 4 && (
            <Box className="space-y-2">
              <TextField label="Experiencia Total" type="number" fullWidth defaultValue={selectedItem?.valor || ''} onChange={(e) => setSelectedItem(s => ({ ...(s||{}), experiencia_total: Number(e.target.value) }))} />
              <TextField label="Nivel" type="number" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), nivel: Number(e.target.value) }))} />
              <TextField label="Racha Actual" type="number" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), racha_actual: Number(e.target.value) }))} />
              <TextField label="Racha Máxima" type="number" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), racha_maxima: Number(e.target.value) }))} />
              <TextField label="Misiones Completadas" type="number" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), misiones_completadas: Number(e.target.value) }))} />
              <TextField label="Horas de Estudio" type="number" fullWidth onChange={(e) => setSelectedItem(s => ({ ...(s||{}), horas_estudio: Number(e.target.value) }))} />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancelar</Button>
          <Button onClick={() => handleSave(selectedItem || {})} variant="contained" color="primary">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AdminPanel;
