import { useState } from 'react';
import { Typography, Switch, Paper, Divider, Button } from '@mui/material';
import { Notifications, Language, Lock, Delete } from '@mui/icons-material';

const Ajustes = () => {
  const [configuracion, setConfiguracion] = useState({
    notificaciones: {
      actividades: true,
      mensajes: true,
      logros: true
    },
    idioma: 'Español',
    privacidad: {
      perfilPublico: true,
      mostrarProgreso: true,
      mostrarLogros: true
    }
  });

  const toggleNotificacion = (tipo) => {
    setConfiguracion(prev => ({
      ...prev,
      notificaciones: {
        ...prev.notificaciones,
        [tipo]: !prev.notificaciones[tipo]
      }
    }));
  };

  const togglePrivacidad = (tipo) => {
    setConfiguracion(prev => ({
      ...prev,
      privacidad: {
        ...prev.privacidad,
        [tipo]: !prev.privacidad[tipo]
      }
    }));
  };

  return (
    <div className="space-y-6">
      <Typography variant="h4" style={{ color: 'var(--text-on-surface)' }} className="mb-6">
        Ajustes
      </Typography>

      {/* Notificaciones */}
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Notifications style={{ color: 'var(--primary)' }} />
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Notificaciones
          </Typography>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Nuevas actividades disponibles
            </Typography>
            <Switch
              checked={configuracion.notificaciones.actividades}
              onChange={() => toggleNotificacion('actividades')}
              color="primary"
            />
          </div>
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Mensajes del foro
            </Typography>
            <Switch
              checked={configuracion.notificaciones.mensajes}
              onChange={() => toggleNotificacion('mensajes')}
              color="primary"
            />
          </div>
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Logros desbloqueados
            </Typography>
            <Switch
              checked={configuracion.notificaciones.logros}
              onChange={() => toggleNotificacion('logros')}
              color="primary"
            />
          </div>
        </div>
      </Paper>

      {/* Idioma */}
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Language style={{ color: 'var(--primary)' }} />
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Idioma
          </Typography>
        </div>

        <div className="space-y-2">
          <Typography style={{ color: 'var(--text-on-surface)' }}>
            Idioma actual: {configuracion.idioma}
          </Typography>
          <Button
            variant="outlined"
            style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}
          >
            Cambiar idioma
          </Button>
        </div>
      </Paper>

      {/* Privacidad */}
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Lock style={{ color: 'var(--primary)' }} />
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Privacidad
          </Typography>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Perfil público
            </Typography>
            <Switch
              checked={configuracion.privacidad.perfilPublico}
              onChange={() => togglePrivacidad('perfilPublico')}
              color="primary"
            />
          </div>
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Mostrar progreso
            </Typography>
            <Switch
              checked={configuracion.privacidad.mostrarProgreso}
              onChange={() => togglePrivacidad('mostrarProgreso')}
              color="primary"
            />
          </div>
          <div className="flex items-center justify-between">
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              Mostrar logros
            </Typography>
            <Switch
              checked={configuracion.privacidad.mostrarLogros}
              onChange={() => togglePrivacidad('mostrarLogros')}
              color="primary"
            />
          </div>
        </div>
      </Paper>

      {/* Cuenta */}
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Delete style={{ color: 'var(--error)' }} />
          <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>
            Cuenta
          </Typography>
        </div>

        <div className="space-y-2">
          <Typography style={{ color: 'var(--text-secondary)' }} className="mb-4">
            Una vez que elimines tu cuenta, no podrás recuperar tu progreso ni tus logros.
          </Typography>
          <Button
            variant="contained"
            style={{ backgroundColor: 'var(--error)' }}
            className="text-white"
          >
            Eliminar cuenta
          </Button>
        </div>
      </Paper>
    </div>
  );
};

export default Ajustes;