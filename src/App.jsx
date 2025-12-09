import { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
const Misiones = lazy(() => import('./pages/Misiones'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Logros = lazy(() => import('./pages/Logros'));
const Estadisticas = lazy(() => import('./pages/Estadisticas'));
const Foro = lazy(() => import('./pages/Foro'));
const Experimentar = lazy(() => import('./pages/Experimentar'));
import './styles/theme.css';
import { AppBar, Toolbar, Box, Typography, Avatar, Menu, MenuItem, IconButton, Button, Fab, Tooltip } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ForumIcon from '@mui/icons-material/Forum';
import TimelineIcon from '@mui/icons-material/Timeline';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SchoolIcon from '@mui/icons-material/School';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import HelpIcon from '@mui/icons-material/Help';
const Perfil = lazy(() => import('./pages/Perfil'));
const Ajustes = lazy(() => import('./pages/Ajustes'));
const AIChat = lazy(() => import('./components/AIChat'));
const TutorialGuide = lazy(() => import('./components/TutorialGuide'));
const PremiumPlans = lazy(() => import('./components/PremiumPlans'));
import Auth from './pages/Auth';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminPanel from './pages/AdminPanel';
import { authService } from './services/authService';
import { databaseService } from './services/databaseService';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initError, setInitError] = useState(null);

  useEffect(() => {
    const initializeServices = async () => {
      try {
        // Asegurar que la base de datos esté inicializada
        await databaseService.ensureInitialized();
        setIsLoading(false);
      } catch (error) {
        console.error('Error al inicializar servicios:', error);
        setInitError(error.message);
        setIsLoading(false);
      }
    };

    initializeServices();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4" style={{ borderColor: 'var(--primary)' }}></div>
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Cargando DevSolve...
          </Typography>
        </div>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
        <div className="text-center p-4">
          <Typography variant="h6" style={{ color: 'var(--error)' }} className="mb-2">
            Error al iniciar la aplicación
          </Typography>
          <Typography variant="body1" style={{ color: 'var(--text-on-surface)' }}>
            {initError}
          </Typography>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
        <AppContent />
      </div>
    </Router>
  );
}

function AppContent() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const user = localStorage.getItem('user');
    return !!user;
  });

  const [estadisticas, setEstadisticas] = useState({
    experienciaTotal: 0,
    racha: 0
  });

  useEffect(() => {
    const cargarDatosUsuario = async () => {
      try {
        const currentUser = authService.getCurrentUser();
        if (!currentUser) return;
        const r = await fetch(`/api/users/${currentUser.id}/stats`)
        const j = await r.json()
        const s = j.data || {}
        setEstadisticas({
          experienciaTotal: s.experienciaTotal || 0,
          racha: s.rachaActual || 0
        })
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
      }
    };
    cargarDatosUsuario();
  }, []);


  const [anchorEl, setAnchorEl] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showTutorial, setShowTutorial] = useState(() => {
    const tutorialVisto = localStorage.getItem('tutorialVisto');
    return tutorialVisto !== 'true';
  });
  const [showPremiumPlans, setShowPremiumPlans] = useState(false);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    localStorage.setItem('tutorialVisto', 'true');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/auth');
  };

  return (
    <>
      {!isAuthenticated ? (
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto mb-4" style={{ borderColor: 'var(--primary)' }}></div>
              <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
                Cargando...
              </Typography>
            </div>
          </div>
        }>
          <Routes>
            <Route path="/auth" element={<Auth setIsAuthenticated={setIsAuthenticated} />} />
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </Suspense>
      ) : (
        <div className="min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
          {/* Nav Principal */}
          <AppBar position="static" style={{ backgroundColor: 'var(--surface)' }} className="shadow-md backdrop-blur-sm sticky top-0 z-50">
            <Toolbar className="justify-between container mx-auto px-4">
              <div className="flex items-center gap-3">
                <img src="/new-logo.svg" alt="DevSolve Logo" className="h-9 hover:scale-105 transition-transform" />
                <Typography variant="h6" className="font-bold tracking-tight" style={{ color: 'var(--text-on-surface)' }}>
                  DevSolve
                </Typography>
              </div>
            
            <div className="flex items-center gap-2 md:gap-4 flex-wrap justify-end">
              <Button
                variant="contained"
                style={{ backgroundColor: 'var(--primary)' }}
                className="hidden sm:flex"
                onClick={() => setShowPremiumPlans(true)}
              >
                Mejorar a Premium
              </Button>

              

              <IconButton onClick={handleClick} className="ml-2">
                <Avatar style={{ backgroundColor: 'var(--surface-container)', color: 'var(--text-on-surface)' }}>U</Avatar>
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                className="mt-2"
              >
                <MenuItem onClick={() => { handleClose(); navigate('/perfil'); }} className="gap-2">
                  <PersonIcon fontSize="small" /> Perfil
                </MenuItem>
                <MenuItem onClick={() => { handleClose(); navigate('/ajustes'); }} className="gap-2">
                  <SettingsIcon fontSize="small" /> Ajustes
                </MenuItem>
                <MenuItem onClick={() => { setDarkMode(!darkMode); handleClose(); }} className="gap-2">
                  <DarkModeIcon fontSize="small" /> {darkMode ? 'Modo Claro' : 'Modo Oscuro'}
                </MenuItem>
                <MenuItem onClick={handleLogout} className="gap-2 text-red-500">
                  <ExitToAppIcon fontSize="small" /> Cerrar Sesión
                </MenuItem>
              </Menu>
            </div>
          </Toolbar>
        </AppBar>

        {/* Nav Secundario */}
        <nav style={{ backgroundColor: 'var(--surface)' }} className="shadow-sm py-2 overflow-x-auto">
          <div className="container mx-auto flex justify-start md:justify-center gap-2 md:gap-8 px-4 md:px-0 min-w-max">

            <NavLink to="/dashboard" className="nav-link">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <DashboardIcon fontSize="small" /> Dashboard
              </span>
            </NavLink>
            <NavLink to="/misiones" className="nav-link">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <SchoolIcon fontSize="small" /> Misiones
              </span>
            </NavLink>
            <NavLink to="/logros" className="nav-link">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <EmojiEventsIcon fontSize="small" /> Logros
              </span>
            </NavLink>
            <NavLink to="/estadisticas" className="nav-link">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <TimelineIcon fontSize="small" /> Estadísticas
              </span>
            </NavLink>
            <NavLink to="/foro" className="nav-link">
              <span className="flex items-center gap-1 whitespace-nowrap">
                <ForumIcon fontSize="small" /> Foro
              </span>
            </NavLink>
            {/* Experimentar oculto del nav */}
          </div>
        </nav>

        {/* Contenido Principal */}
        <main className="container mx-auto py-8 px-4">
          <Suspense fallback={
            <div className="min-h-[200px] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" style={{ borderColor: 'var(--primary)' }}></div>
            </div>
          }>
            <Routes>
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/misiones" element={<ProtectedRoute><Misiones /></ProtectedRoute>} />
              <Route path="/logros" element={<ProtectedRoute><Logros /></ProtectedRoute>} />
              <Route path="/estadisticas" element={<ProtectedRoute><Estadisticas /></ProtectedRoute>} />
              <Route path="/foro" element={<ProtectedRoute><Foro /></ProtectedRoute>} />
              <Route path="/experimentar" element={<ProtectedRoute><Experimentar /></ProtectedRoute>} />
              <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
              <Route path="/ajustes" element={<ProtectedRoute><Ajustes /></ProtectedRoute>} />
              <Route path="/admin" element={<ProtectedAdminRoute><AdminPanel /></ProtectedAdminRoute>} />
              <Route path="/" element={<Auth setIsAuthenticated={setIsAuthenticated} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>

          {/* Sección de Anuncios */}
          <div className="mt-8 p-6 rounded-xl shadow-md" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography variant="h6" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
              Anuncios Publicitarios
            </Typography>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
                <Typography variant="subtitle1" className="font-semibold mb-2">
                  Curso Premium de Java
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Accede a contenido exclusivo y certificaciones.
                </Typography>
              </div>
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
                <Typography variant="subtitle1" className="font-semibold mb-2">
                  Eventos de Programación
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Participa en hackathons y workshops en vivo.
                </Typography>
              </div>
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
                <Typography variant="subtitle1" className="font-semibold mb-2">
                  Membresía Pro
                </Typography>
                <Typography variant="body2" style={{ color: 'var(--text-secondary)' }}>
                  Desbloquea todas las características premium.
                </Typography>
              </div>
            </div>
          </div>
        </main>

          {/* Botones flotantes */}
          <Box className="fixed bottom-4 right-4 flex flex-col gap-2">
            <Tooltip title="Guía de DevSolve" placement="left">
              <Fab
                size="medium"
                onClick={() => setShowTutorial(true)}
                style={{ backgroundColor: 'var(--secondary)', color: 'white' }}
              >
                <HelpIcon />
              </Fab>
            </Tooltip>
            <Tooltip title="Asistente AI" placement="left">
              <Fab
                className="ai-assistant-button"
                size="medium"
                onClick={() => setShowChat(true)}
                style={{ backgroundColor: 'var(--primary)', color: 'white' }}
              >
                <SmartToyIcon />
              </Fab>
            </Tooltip>
          </Box>

          {/* Chatbot AI */}
          {showChat && (
            <Suspense fallback={null}>
              <AIChat onClose={() => setShowChat(false)} />
            </Suspense>
          )}

          {/* Tutorial Guide */}
          {showTutorial && (
            <Suspense fallback={null}>
              <TutorialGuide onClose={() => setShowTutorial(false)} />
            </Suspense>
          )}
          {showPremiumPlans && (
            <Suspense fallback={null}>
              <PremiumPlans open={showPremiumPlans} onClose={() => setShowPremiumPlans(false)} />
            </Suspense>
          )}
        </div>
      )}
    </>
  );
}



export default App;
