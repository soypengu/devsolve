import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { Assignment, Code } from '@mui/icons-material';
import { adminApi } from '../services/adminApi';
import { authService } from '../services/authService';
import ObjetosGame from '../components/ObjetosGame';
import ConstructoresGame from '../components/ConstructoresGame';
import ClasesObjetos from '../components/ClasesObjetos';
import EncapsulamientoGame from '../components/EncapsulamientoGame';
import HerenciaGame from '../components/HerenciaGame';
import PolimorfismoGame from '../components/PolimorfismoGame';
import ColeccionesGame from '../components/ColeccionesGame';
import AbstractasGame from '../components/AbstractasGame';
import InterfacesGame from '../components/InterfacesGame';
import GenericosGame from '../components/GenericosGame';
import ExcepcionesGame from '../components/ExcepcionesGame';
import PatronesGame from '../components/PatronesGame';


const Misiones = () => {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const userLevel = currentUser?.nivelProgramacion || null;

  const [showLevelSelector, setShowLevelSelector] = useState(!userLevel);
  const [misionActiva, setMisionActiva] = useState(null);
  const [misiones, setMisiones] = useState([
    { id: 201, titulo: 'Objetos', descripcion: 'Crea y usa objetos correctamente.', experiencia: 500, dificultad: 'Principiante', desbloqueada: true, completada: false },
    { id: 202, titulo: 'Constructores', descripcion: 'Inicializa objetos correctamente.', experiencia: 550, dificultad: 'Principiante', desbloqueada: false, completada: false, requiere: [201] },
    { id: 203, titulo: 'Clases y Métodos', descripcion: 'Define clases y métodos funcionales.', experiencia: 600, dificultad: 'Principiante', desbloqueada: false, completada: false, requiere: [202] },
    { id: 204, titulo: 'Encapsulamiento', descripcion: 'Protege datos con getters/setters.', experiencia: 650, dificultad: 'Principiante', desbloqueada: false, completada: false, requiere: [203] },

    { id: 301, titulo: 'Herencia', descripcion: 'Construye jerarquías con herencia.', experiencia: 700, dificultad: 'Intermedio', desbloqueada: false, completada: false, requiere: [204] },
    { id: 302, titulo: 'Polimorfismo', descripcion: 'Comportamientos distintos con misma interfaz.', experiencia: 750, dificultad: 'Intermedio', desbloqueada: false, completada: false, requiere: [301] },
    { id: 303, titulo: 'Colecciones', descripcion: 'Usa listas y recorre elementos.', experiencia: 800, dificultad: 'Intermedio', desbloqueada: false, completada: false, requiere: [302] },
    { id: 304, titulo: 'Abstracción', descripcion: 'Clases abstractas y métodos.', experiencia: 850, dificultad: 'Intermedio', desbloqueada: false, completada: false, requiere: [303] },

    { id: 401, titulo: 'Interfaces', descripcion: 'Define contratos e implementaciones.', experiencia: 900, dificultad: 'Avanzado', desbloqueada: false, completada: false, requiere: [304] },
    { id: 402, titulo: 'Genéricos', descripcion: 'Usa tipos parametrizados.', experiencia: 950, dificultad: 'Avanzado', desbloqueada: false, completada: false, requiere: [401] },
    { id: 403, titulo: 'Excepciones', descripcion: 'Controla errores con try/catch.', experiencia: 1000, dificultad: 'Avanzado', desbloqueada: false, completada: false, requiere: [402] },
    { id: 404, titulo: 'Patrones de Diseño', descripcion: 'Aplica Singleton o Factory.', experiencia: 1050, dificultad: 'Avanzado', desbloqueada: false, completada: false, requiere: [403] }
  ]);

  useEffect(() => {
    const progressKey = `missionsProgress_${currentUser?.id}`
    const progress = JSON.parse(localStorage.getItem(progressKey) || '{}')
    setMisiones(prev => prev.map(m => {
      const completed = !!progress[m.id]
      const unlocked = m.requiere ? m.requiere.every(r => progress[r]) : true
      return { ...m, completada: completed, desbloqueada: unlocked }
    }))
    ;(async () => {
      try {
        const rows = await adminApi.getActivities()
        setMisiones(prev => {
          const extras = (rows || []).map(r => ({
            id: 100000 + (r.id || 0),
            titulo: r.titulo || 'Actividad',
            descripcion: `${r.tipo || 'General'} • Dificultad: ${r.dificultad || 'N/A'}`,
            experiencia: r.xp || 0,
            dificultad: (r.dificultad || 'Intermedio'),
            desbloqueada: true,
            completada: false
          }))
          return [...extras, ...prev]
        })
      } catch (e) {
      }
    })()
  }, [])

  const handleLevelSelect = async (nivel) => {
    try {
      const updatedUser = { ...currentUser, nivelProgramacion: nivel };
      await authService.updateUserProfile(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setShowLevelSelector(false);
      window.location.reload();
    } catch (error) {
      console.error('Error al actualizar el nivel:', error);
    }
  };

  const filteredMisiones = misiones.filter(mision => {
    if (!userLevel) return false;
    switch(userLevel) {
      case 'principiante':
        return mision.dificultad === 'Principiante';
      case 'intermedio':
        return ['Principiante', 'Intermedio'].includes(mision.dificultad);
      case 'avanzado':
        return true;
      default:
        return false;
    }
  });

  if (showLevelSelector) {
    return (
      <div className="space-y-6">
        <div style={{ backgroundColor: 'var(--surface)' }} className="rounded-xl p-6 shadow-md border border-secondary/20">
          <h2 style={{ color: 'var(--text-on-surface)' }} className="text-2xl font-bold mb-4">Selecciona tu nivel de programación</h2>
          <p style={{ color: 'var(--text-secondary)' }} className="mb-6">Para mostrarte las misiones más adecuadas, necesitamos saber tu nivel de experiencia en programación.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => handleLevelSelect('principiante')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Principiante</button>
            <button
              onClick={() => handleLevelSelect('intermedio')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Intermedio</button>
            <button
              onClick={() => handleLevelSelect('avanzado')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Avanzado</button>
          </div>
        </div>
      </div>
    );
  }

  const handleMissionComplete = (missionId) => {
    const progressKey = `missionsProgress_${currentUser?.id}`
    const progress = JSON.parse(localStorage.getItem(progressKey) || '{}')
    progress[missionId] = true
    localStorage.setItem(progressKey, JSON.stringify(progress))
    setMisiones(prev => prev.map(m => {
      const completed = !!progress[m.id]
      const unlocked = m.requiere ? m.requiere.every(r => progress[r]) : true
      return { ...m, completada: completed, desbloqueada: unlocked }
    }))
    setMisionActiva(null)
  }

  const renderMisionActiva = () => {
    switch(misionActiva) {
      case 201:
        return <ObjetosGame onComplete={() => handleMissionComplete(201)} />;
      case 202:
        return <ConstructoresGame onComplete={() => handleMissionComplete(202)} />;
      case 203:
        return <ClasesObjetos />;
      case 204:
        return <EncapsulamientoGame onComplete={() => handleMissionComplete(204)} />;

      case 301:
        return <HerenciaGame onComplete={() => handleMissionComplete(301)} />;
      case 302:
        return <PolimorfismoGame onComplete={() => handleMissionComplete(302)} />;
      case 303:
        return <ColeccionesGame onComplete={() => handleMissionComplete(303)} />;
      case 304:
        return <AbstractasGame onComplete={() => handleMissionComplete(304)} />;

      case 401:
        return <InterfacesGame onComplete={() => handleMissionComplete(401)} />;
      case 402:
        return <GenericosGame onComplete={() => handleMissionComplete(402)} />;
      case 403:
        return <ExcepcionesGame onComplete={() => handleMissionComplete(403)} />;
      case 404:
        return <PatronesGame onComplete={() => handleMissionComplete(404)} />;
      default:
        return null;
    }
  };

  if (misionActiva) {
    return renderMisionActiva();
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMisiones.map((mision) => (
          <div 
            key={mision.id}
            onClick={() => mision.desbloqueada && setMisionActiva(mision.id)}
            style={{ backgroundColor: 'var(--surface)' }}
            className={`rounded-xl p-6 shadow-md border ${mision.desbloqueada ? 'border-secondary/20 hover:shadow-lg cursor-pointer' : 'border-gray-200 opacity-75'} transition-all`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${mision.desbloqueada ? 'bg-primary-light/10' : 'bg-gray-100'}`}>
                <Assignment className={mision.desbloqueada ? 'text-primary text-2xl' : 'text-gray-400 text-2xl'} />
              </div>
              <div className="flex-1">
                <h3 style={{ color: 'var(--text-on-surface)' }} className="text-xl font-semibold mb-2">{mision.titulo}</h3>
                <p style={{ color: 'var(--text-secondary)' }} className="mb-4">{mision.descripcion}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${mision.desbloqueada ? 'text-primary' : 'text-gray-400'}`}>
                    {mision.experiencia} XP {mision.completada ? '• Completada' : ''}
                  </span>
                  <span style={{ color: 'var(--text-secondary)' }} className="text-sm">Dificultad: {mision.dificultad}</span>
                </div>
                {!mision.desbloqueada && mision.requiere && (
                  <div style={{ color: 'var(--text-secondary)' }} className="mt-3 text-sm">
                    Requiere completar: {mision.requiere.map(id => 
                      misiones.find(m => m.id === id)?.titulo
                    ).join(', ')}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Ejercicios = () => {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const userLevel = currentUser?.nivelProgramacion || null;
  const [ejercicioActivo, setEjercicioActivo] = useState(null);

  useEffect(() => {
    if (ejercicioActivo) {
      // Lógica adicional cuando se activa un ejercicio
      console.log('Ejercicio activado:', ejercicioActivo);
    }
  }, [ejercicioActivo]);

  const renderEjercicioActivo = () => {
    switch(ejercicioActivo) {
      case 1:
      case 2:
        return <CalculadoraBloques />;
      default:
        return null;
    }
  };

  if (ejercicioActivo) {
    return renderEjercicioActivo();
  }

  const [showLevelSelector, setShowLevelSelector] = useState(!userLevel);
  const [ejercicios] = useState([
    // Ejercicios para Principiantes
    {
      id: 1,
      titulo: 'Calculadora Simple',
      descripcion: 'Implementa una calculadora básica con operaciones aritméticas.',
      experiencia: 300,
      tiempo: 30,
      dificultad: 'Principiante',
      desbloqueado: true,
      completado: false
    },
    {
      id: 2,
      titulo: 'Manipulación de Strings',
      descripcion: 'Resuelve ejercicios prácticos sobre manipulación de cadenas.',
      experiencia: 400,
      tiempo: 45,
      dificultad: 'Principiante',
      desbloqueado: false,
      completado: false,
      requiere: [1]
    },
    {
      id: 3,
      titulo: 'Arrays y Bucles',
      descripcion: 'Practica el manejo de arrays y estructuras de control.',
      experiencia: 450,
      tiempo: 50,
      dificultad: 'Principiante',
      desbloqueado: false,
      completado: false,
      requiere: [1]
    },
    {
      id: 4,
      titulo: 'Métodos y Funciones',
      descripcion: 'Aprende a crear y utilizar métodos en Java.',
      experiencia: 500,
      tiempo: 60,
      dificultad: 'Principiante',
      desbloqueado: false,
      completado: false,
      requiere: [2, 3]
    },
    // Ejercicios Intermedios
    {
      id: 5,
      titulo: 'Gestión de Estudiantes',
      descripcion: 'Crea una aplicación para gestionar estudiantes usando POO.',
      experiencia: 600,
      tiempo: 60,
      dificultad: 'Intermedio',
      desbloqueado: false,
      completado: false,
      requiere: [4]
    },
    {
      id: 6,
      titulo: 'Sistema de Biblioteca',
      descripcion: 'Desarrolla un sistema de gestión de libros y préstamos.',
      experiencia: 700,
      tiempo: 75,
      dificultad: 'Intermedio',
      desbloqueado: false,
      completado: false,
      requiere: [5]
    },
    {
      id: 7,
      titulo: 'Manejo de Excepciones',
      descripcion: 'Implementa un sistema robusto de manejo de errores.',
      experiencia: 750,
      tiempo: 80,
      dificultad: 'Intermedio',
      desbloqueado: false,
      completado: false,
      requiere: [5]
    },
    {
      id: 8,
      titulo: 'Interfaces Gráficas',
      descripcion: 'Crea una aplicación con interfaz gráfica usando Swing.',
      experiencia: 800,
      tiempo: 90,
      dificultad: 'Intermedio',
      desbloqueado: false,
      completado: false,
      requiere: [6, 7]
    },
    // Ejercicios Avanzados
    {
      id: 9,
      titulo: 'Sistema de Inventario',
      descripcion: 'Desarrolla un sistema de inventario con herencia y polimorfismo.',
      experiencia: 900,
      tiempo: 100,
      dificultad: 'Avanzado',
      desbloqueado: false,
      completado: false,
      requiere: [8]
    },
    {
      id: 10,
      titulo: 'Conexión a Base de Datos',
      descripcion: 'Implementa un CRUD completo con MySQL y JDBC.',
      experiencia: 1000,
      tiempo: 120,
      dificultad: 'Avanzado',
      desbloqueado: false,
      completado: false,
      requiere: [9]
    },
    {
      id: 11,
      titulo: 'API REST',
      descripcion: 'Desarrolla una API REST completa con Spring Boot.',
      experiencia: 1100,
      tiempo: 150,
      dificultad: 'Avanzado',
      desbloqueado: false,
      completado: false,
      requiere: [10]
    },
    {
      id: 12,
      titulo: 'Microservicios',
      descripcion: 'Crea una arquitectura de microservicios con Spring Cloud.',
      experiencia: 1200,
      tiempo: 180,
      dificultad: 'Avanzado',
      desbloqueado: false,
      completado: false,
      requiere: [11]
    }
  ]);

  const filteredEjercicios = ejercicios.filter(ejercicio => {
    if (!userLevel) return false;
    switch(userLevel) {
      case 'principiante':
        return ejercicio.dificultad === 'Principiante';
      case 'intermedio':
        return ['Principiante', 'Intermedio'].includes(ejercicio.dificultad);
      case 'avanzado':
        return true;
      default:
        return false;
    }
  });

  const handleLevelSelect = async (nivel) => {
    try {
      const updatedUser = { ...currentUser, nivelProgramacion: nivel };
      await authService.updateUserProfile(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setShowLevelSelector(false);
      window.location.reload();
    } catch (error) {
      console.error('Error al actualizar el nivel:', error);
    }
  };

  if (showLevelSelector) {
    return (
      <div className="space-y-6">
        <div style={{ backgroundColor: 'var(--surface)' }} className="rounded-xl p-6 shadow-md border border-secondary/20">
          <h2 style={{ color: 'var(--text-on-surface)' }} className="text-2xl font-bold mb-4">Selecciona tu nivel de programación</h2>
          <p style={{ color: 'var(--text-secondary)' }} className="mb-6">Para mostrarte las misiones más adecuadas, necesitamos saber tu nivel de experiencia en programación.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => handleLevelSelect('principiante')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Principiante</button>
            <button
              onClick={() => handleLevelSelect('intermedio')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Intermedio</button>
            <button
              onClick={() => handleLevelSelect('avanzado')}
              className="p-4 rounded-lg border border-primary hover:bg-primary hover:text-white transition-all"
              style={{ color: 'var(--primary)' }}
            >Avanzado</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div style={{ backgroundColor: 'var(--surface)' }} className="rounded-xl p-8 text-center shadow-md border border-secondary/20">
        <h2 style={{ color: 'var(--text-on-surface)' }} className="text-3xl font-bold mb-4">¡Próximamente!</h2>
        <p style={{ color: 'var(--text-secondary)' }} className="text-lg mb-6">
          Estamos trabajando en nuevos ejercicios prácticos para ayudarte a mejorar tus habilidades de programación.
          ¡Vuelve pronto para descubrir nuevos desafíos!
        </p>
        <div className="flex justify-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Code style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-on-surface)' }}>+50 Ejercicios</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Assignment style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--text-on-surface)' }}>3 Niveles</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ActividadesContainer = () => {
  const [seccionActiva, setSeccionActiva] = useState('misiones');
  const navigate = useNavigate();

  const cambiarSeccion = (seccion) => {
    setSeccionActiva(seccion);
  };

  const renderSeccion = () => {
    switch(seccionActiva) {
      case 'misiones':
        return <Misiones />;
      case 'ejercicios':
        return <Ejercicios />;
      default:
        return <Misiones />;
    }
  };

  return (
    <div className="space-y-8">
      <div style={{ backgroundColor: 'var(--surface)' }} className="rounded-xl p-6 shadow-md border border-secondary/20">
        <div className="flex gap-4">
          <button
            onClick={() => cambiarSeccion('misiones')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              seccionActiva === 'misiones'
                ? 'bg-primary text-white shadow-md'
                : 'hover:bg-primary-light/10'
            }`}
            style={{
              backgroundColor: seccionActiva === 'misiones' ? 'var(--primary)' : 'var(--surface-container)',
              color: seccionActiva === 'misiones' ? 'white' : 'var(--text-secondary)'
            }}
          >
            Misiones
          </button>
          <button
            onClick={() => cambiarSeccion('ejercicios')}
            className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
              seccionActiva === 'ejercicios'
                ? 'bg-primary text-white shadow-md'
                : 'hover:bg-primary-light/10'
            }`}
            style={{
              backgroundColor: seccionActiva === 'ejercicios' ? 'var(--primary)' : 'var(--surface-container)',
              color: seccionActiva === 'ejercicios' ? 'white' : 'var(--text-secondary)'
            }}
          >
            Ejercicios
          </button>
        </div>
      </div>
      {renderSeccion()}
    </div>
  );
};

export default ActividadesContainer;
