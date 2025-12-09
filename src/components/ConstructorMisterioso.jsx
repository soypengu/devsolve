import { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, IconButton, Tooltip, LinearProgress, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, Fade } from '@mui/material';
import { LightbulbOutlined, Terminal, Build, Star, Code, School, Rocket, SportsEsports, Psychology, Engineering } from '@mui/icons-material';
import './ConstructorMisterioso.css';
import LentesPensando from '../assets/Lentes-pensando.svg';

// Estilos CSS personalizados para animaciones
const styles = {
  '@keyframes shake': {
    '0%, 100%': { transform: 'translateX(0)' },
    '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
    '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' }
  },
  '@keyframes rotate360': {
    'from': { transform: 'rotate(0deg)' },
    'to': { transform: 'rotate(360deg)' }
  },
  '@keyframes pulse': {
    '0%': { transform: 'scale(1)' },
    '50%': { transform: 'scale(1.05)' },
    '100%': { transform: 'scale(1)' }
  },
  '.shake': {
    animation: 'shake 0.5s ease-in-out'
  },
  '.rotate-360': {
    animation: 'rotate360 1s linear'
  },
  '.pulse': {
    animation: 'pulse 1s ease-in-out infinite'
  }
};

const ConstructorMisterioso = ({ testMode = false }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const savedProgress = testMode ? null : JSON.parse(localStorage.getItem(`constructorMisterioso_${currentUser?.id}`));

  const [currentRoom, setCurrentRoom] = useState(savedProgress?.currentRoom || 1);
  const [code, setCode] = useState(savedProgress?.code || '');
  const [output, setOutput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [stars, setStars] = useState(savedProgress?.stars || 0);
  const [attempts, setAttempts] = useState(savedProgress?.attempts || 0);
  const [startTime, setStartTime] = useState(Date.now());
  const [showIntro, setShowIntro] = useState(() => {
    const tutorialCompleted = localStorage.getItem(`tutorialCompleted_${currentUser?.id}`);
    return !tutorialCompleted;
  });
  const [activeStep, setActiveStep] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);

  // Función para guardar el progreso
  const saveProgress = () => {
    if (!testMode && currentUser?.id) {
      localStorage.setItem(`constructorMisterioso_${currentUser.id}`, JSON.stringify({
        currentRoom,
        code,
        stars,
        attempts
      }));
    }
  };

  const introSteps = [
    {
      label: 'Bienvenido a la Estación',
      description: 'Te has despertado en una misteriosa estación científica abandonada. Los sistemas están fallando y necesitas reactivar la IA central para escapar.',
      icon: <Rocket />
    },
    {
      label: 'Tu Misión',
      description: 'Para reactivar la IA, deberás demostrar tus conocimientos de Programación Orientada a Objetos (POO) resolviendo una serie de desafíos.',
      icon: <Psychology />
    },
    {
      label: 'Mecánicas del Juego',
      description: 'En cada sala encontrarás un desafío de programación. Escribe el código correcto, gana estrellas por tu eficiencia y desbloquea nuevas áreas de la estación.',
      icon: <SportsEsports />
    },
    {
      label: '¡Comienza la Aventura!',
      description: 'Usa las pistas cuando las necesites y recuerda: la precisión y la velocidad son clave para obtener más estrellas. ¿Estás listo para comenzar?',
      icon: <Engineering />
    }
  ];

  const rooms = [
    {
      id: 1,
      title: 'La Terminal Silenciosa',
      description: 'Te despiertas en una estación científica abandonada. La única forma de escapar es reactivar la IA central, pero primero debes entender qué es una clase en programación. Observa las pantallas dañadas a tu alrededor...',
      hint: 'Una clase es como un plano o molde que define las características y comportamientos de un objeto. Intenta crear una clase Robot con un constructor que inicialice su nombre.',
      expectedCode: `class Robot {
  constructor(nombre) {
    this.nombre = nombre;
  }
}`,
      validation: (code) => {
        return code.includes('class Robot') && code.includes('constructor') && code.includes('this.nombre');
      }
    },
    {
      id: 2,
      title: 'El Constructor Descompuesto',
      description: 'Las pantallas parpadean mostrando fragmentos de código. La IA necesita más información para funcionar. Debes entender cómo inicializar objetos correctamente.',
      hint: 'El constructor es un método especial que se ejecuta al crear un objeto. Debe inicializar las propiedades modelo y energía usando this.',
      expectedCode: `constructor(modelo, energia) {
  this.modelo = modelo;
  this.energia = energia;
}`,
      validation: (code) => {
        return code.includes('constructor') && code.includes('this.modelo') && code.includes('this.energia');
      }
    },
    {
      id: 3,
      title: 'El Corredor de Objetos',
      description: 'Hologramas de robots desfilan por el corredor. Cada uno es único, con diferentes modelos y niveles de energía. Debes crear instancias para probar el sistema.',
      hint: 'Para crear un objeto, usa la palabra clave new seguida del nombre de la clase y los parámetros del constructor.',
      expectedCode: `const robot1 = new Robot("RX-100", 75);
const robot2 = new Robot("RX-200", 100);`,
      validation: (code) => {
        return code.includes('new Robot') && code.includes('RX-') && code.match(/\d+/g)?.length >= 2;
      }
    },
    {
      id: 4,
      title: 'El Comportamiento Perdido',
      description: 'La IA comienza a despertar, pero necesita métodos para interactuar. Los robots deben poder realizar acciones usando sus propiedades.',
      hint: 'Un método es una función dentro de una clase que puede acceder a las propiedades del objeto usando this.',
      expectedCode: `function mostrarEstado() {
  return \`Robot \${this.modelo} - Energía: \${this.energia}%\`;
}`,
      validation: (code) => {
        return code.includes('function') && code.includes('return') && code.includes('${this.modelo}') && code.includes('${this.energia}');
      }
    }
  ];

  const currentRoomData = rooms[currentRoom - 1];

  useEffect(() => {
    if (currentRoom === 1) {
      setStartTime(Date.now());
      setAttempts(0);
    }
  }, [currentRoom]);

  const calculateStars = () => {
    const timeSpent = (Date.now() - startTime) / 1000; // en segundos
    const maxTime = 300; // 5 minutos por sala
    const maxAttempts = 5;

    let stars = 3;
    if (timeSpent > maxTime) stars--;
    if (attempts > maxAttempts) stars--;

    return Math.max(1, stars);
  };

  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [showTransition, setShowTransition] = useState(false);

  const [showCompletionDialog, setShowCompletionDialog] = useState(false);

  const handleMissionComplete = () => {
    if (testMode) return;
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const totalExp = stars * 100;
    const updatedUser = {
      ...currentUser,
      experiencia: (currentUser.experiencia || 0) + totalExp
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    const misiones = JSON.parse(localStorage.getItem('misiones') || '[]');
    const nextMission = misiones.find(m => m.id === 2);
    if (nextMission) {
      nextMission.desbloqueada = true;
      localStorage.setItem('misiones', JSON.stringify(misiones));
    }
    if (currentUser?.id) {
      localStorage.removeItem(`constructorMisterioso_${currentUser.id}`);
    }
  };

  const handleCodeSubmit = () => {
    try {
      setAttempts(prev => prev + 1);
      saveProgress();
      
      if (currentRoomData.validation(code)) {
        const earnedStars = calculateStars();
        setShowSuccess(true);
        setStars(prev => prev + earnedStars);

        setTimeout(() => {
          if (currentRoom < rooms.length) {
            setShowTransition(true);
            setOutput('¡Correcto! La energía fluye por los sistemas. Avanzando a la siguiente sala...');
            
            setTimeout(() => {
            const nextRoom = currentRoom + 1;
            setCurrentRoom(nextRoom);
            setCode('');
            setShowHint(false);
            setStartTime(Date.now());
            setAttempts(0);
            setShowSuccess(false);
            setShowTransition(false);
            setShowCompletionDialog(true);
            
            // Guardamos el progreso al avanzar de sala
            if (currentUser?.id) {
              localStorage.setItem(`constructorMisterioso_${currentUser.id}`, JSON.stringify({
                currentRoom: nextRoom,
                code: '',
                stars,
                attempts: 0
              }));
            }
          }, 1500);
          } else {
            setOutput('¡Felicitaciones! Has reactivado la IA y escapado de la estación. Dominas los conceptos básicos de POO.');
            handleMissionComplete();
            setShowCompletionDialog(true);
          }
        }, 1000);
      } else {
        setShowError(true);
        setOutput('Error de compilación. Los sistemas no responden. Revisa la lógica de tu código.');
        setTimeout(() => setShowError(false), 1000);
      }
    } catch (error) {
      setOutput(`Error del sistema: ${error.message}`);
    }
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleIntroComplete = () => {
    setShowAnimation(true);
    if (!testMode && currentUser?.id) {
      localStorage.setItem(`tutorialCompleted_${currentUser.id}`, 'true');
    }
    setTimeout(() => {
      setShowIntro(false);
      setShowAnimation(false);
    }, 1000);
  };

  useEffect(() => {
    // Verificar el estado global del tutorial
    const globalTutorialState = testMode ? null : localStorage.getItem('globalTutorialCompleted');
    if (globalTutorialState === 'true') {
      setShowIntro(false);
    }
  }, []);

  const handleGlobalTutorialComplete = () => {
    if (!testMode) localStorage.setItem('globalTutorialCompleted', 'true');
    handleIntroComplete();
  };

  if (showIntro) {
    return (
      <Dialog
        open={true}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--surface)',
            backgroundImage: 'linear-gradient(45deg, var(--surface-container) 25%, transparent 25%, transparent 75%, var(--surface-container) 75%, var(--surface-container)), linear-gradient(45deg, var(--surface-container) 25%, transparent 25%, transparent 75%, var(--surface-container) 75%, var(--surface-container))',
            backgroundSize: '60px 60px',
            backgroundPosition: '0 0, 30px 30px',
            p: { xs: 2, sm: 3 },
            margin: { xs: 2, sm: 'auto' },
            width: { xs: 'calc(100% - 32px)', sm: '100%' },
            maxHeight: { xs: '85vh', sm: 'auto' },
            overflowY: 'auto',
            borderRadius: { xs: '16px', sm: '8px' }
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            color: 'var(--text-on-surface)', 
            textAlign: 'center', 
            p: { xs: 2, sm: 3 },
            borderBottom: '1px solid var(--surface-container)'
          }}
        >
          <Typography 
            variant="h4" 
            sx={{ 
              fontWeight: 'bold', 
              mb: 2, 
              fontSize: { xs: '1.75rem', sm: '2.125rem' },
              lineHeight: { xs: 1.2, sm: 1.3 }
            }}
          >
            Constructor Misterioso
          </Typography>
          <Typography 
            variant="subtitle1" 
            sx={{ 
              color: 'var(--text-secondary)', 
              fontSize: { xs: '1rem', sm: '1.1rem' },
              maxWidth: '600px',
              margin: '0 auto'
            }}
          >
            Una Aventura de Programación
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stepper 
            activeStep={activeStep} 
            orientation="vertical"
            sx={{
              '& .MuiStepLabel-root': {
                py: { xs: 1.5, sm: 2 }
              },
              '& .MuiStepContent-root': {
                ml: { xs: 2, sm: 3 },
                borderLeft: '2px solid var(--surface-container)'
              }
            }}
          >
            {introSteps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: { xs: 36, sm: 40 },
                        height: { xs: 36, sm: 40 },
                        borderRadius: '50%',
                        bgcolor: index <= activeStep ? 'var(--primary)' : 'var(--surface-container)',
                        color: index <= activeStep ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.1)'
                        }
                      }}
                    >
                      {step.icon}
                    </Box>
                  )}
                >
                  <Typography 
                    sx={{ 
                      color: 'var(--text-on-surface)',
                      fontSize: { xs: '1.1rem', sm: '1.2rem' },
                      fontWeight: 500
                    }}
                  >
                    {step.label}
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Typography 
                    sx={{ 
                      color: 'var(--text-secondary)', 
                      my: 2,
                      fontSize: { xs: '0.95rem', sm: '1rem' },
                      lineHeight: 1.6
                    }}
                  >
                    {step.description}
                  </Typography>
                  <Box sx={{ mb: 2, mt: 3 }}>
                    <Button
                      variant="contained"
                      onClick={index === introSteps.length - 1 ? handleGlobalTutorialComplete : handleNext}
                      sx={{ 
                        bgcolor: 'var(--primary)',
                        py: { xs: 1.2, sm: 1.5 },
                        px: { xs: 3, sm: 4 },
                        fontSize: { xs: '0.95rem', sm: '1rem' },
                        '&:hover': {
                          bgcolor: 'var(--primary-dark)',
                          transform: 'translateY(-2px)'
                        },
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {index === introSteps.length - 1 ? '¡Comenzar Aventura!' : 'Continuar'}
                    </Button>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </DialogContent>
      </Dialog>
    );
  }

return (
    <Fade in={!showAnimation}>
      <Box sx={{ p: 3, '& > *': { mb: 3 } }}>
        {/* Diálogo de Completado */}
        <Dialog
          open={showCompletionDialog}
          onClose={() => setShowCompletionDialog(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              bgcolor: 'var(--surface)',
              backgroundImage: 'linear-gradient(45deg, var(--surface-container) 25%, transparent 25%, transparent 75%, var(--surface-container) 75%, var(--surface-container))',
              backgroundSize: '60px 60px',
              backgroundPosition: '0 0, 30px 30px',
              p: 2.5
            }
          }}
        >
          <Box sx={{ textAlign: 'center', p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                mb: 3
              }}
            >
              <img 
                src={LentesPensando} 
                alt="Lentes Pensando"
                style={{ 
                  width: '150px',
                  height: '150px',
                  animation: 'float 3s ease-in-out infinite'
                }}
              />
              <Typography variant="h5" sx={{ color: 'var(--text-on-surface)', mb: 2 }}>
                {currentRoom < rooms.length ? '¡Sala Completada!' : '¡Misión Completada!'}
              </Typography>
              <Typography sx={{ color: 'var(--text-secondary)', mb: 3 }}>
                {currentRoom < rooms.length 
                  ? `¡Excelente trabajo! Has ganado ${stars} estrellas en esta sala.` 
                  : `¡Felicitaciones! Has completado todas las salas y ganado un total de ${stars} estrellas.`
                }
              </Typography>
              <Button
                variant="contained"
                onClick={() => setShowCompletionDialog(false)}
                sx={{ 
                  bgcolor: 'var(--primary)',
                  '&:hover': { bgcolor: 'var(--primary-dark)' }
                }}
              >
                {currentRoom < rooms.length ? 'Continuar a la siguiente sala' : 'Finalizar misión'}
              </Button>
            </Box>
          </Box>
        </Dialog>
        {/* Cabecera y Progreso */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" sx={{ color: 'var(--text-on-surface)' }}>
            Constructor Misterioso
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <School sx={{ color: 'var(--primary)' }} />
            <Typography sx={{ color: 'var(--text-secondary)' }}>
              Estrellas: {stars}
            </Typography>
          </Box>
        </Box>
        
        <LinearProgress 
          variant="determinate" 
          value={(currentRoom / rooms.length) * 100}
          sx={{ 
            bgcolor: 'var(--surface-container)', 
            height: 8, 
            borderRadius: 1
          }}
        />

        {/* Sala Actual */}
        <Paper 
          elevation={3} 
          sx={{ 
            bgcolor: 'var(--surface-container)',
            p: 3,
            transition: 'all 0.3s ease'
          }}
        >
          <Typography variant="h5" sx={{ color: 'var(--text-on-surface)', mb: 2 }}>
            {currentRoomData.title}
          </Typography>
          <Typography sx={{ color: 'var(--text-secondary)', mb: 2 }}>
            {currentRoomData.description}
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Code sx={{ color: 'var(--primary)' }} />
              <Typography sx={{ color: 'var(--text-secondary)' }}>
                Intentos: {attempts}
              </Typography>
            </Box>
            <Tooltip title="Ver Pista">
              <IconButton onClick={() => setShowHint(!showHint)}>
                <LightbulbOutlined sx={{ color: 'var(--primary)' }} />
              </IconButton>
            </Tooltip>
          </Box>
          {showHint && (
            <Paper sx={{ 
              p: 2, 
              mt: 2, 
              bgcolor: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <LightbulbOutlined sx={{ color: 'var(--primary)' }} />
              <Typography sx={{ color: 'var(--text-on-surface)' }}>
                {currentRoomData.hint}
              </Typography>
            </Paper>
          )}
        </Paper>

        {/* Terminal Simulada */}
        <Paper 
          elevation={3} 
          sx={{ 
            p: 3,
            bgcolor: 'var(--surface-container)',
            border: showSuccess ? '2px solid var(--success-container)' : showError ? '2px solid var(--error-container)' : 'none',
            transform: `perspective(1000px) rotateX(${showSuccess ? '2deg' : '0deg'})`,
            transition: 'all 0.3s ease',
            opacity: showTransition ? 0.5 : 1,
            scale: showTransition ? 0.95 : 1
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Terminal 
              sx={{ 
                color: 'var(--primary)',
                animation: showSuccess ? 'rotate360 1s linear' : 'none'
              }} 
            />
            <Typography variant="h6" sx={{ color: 'var(--text-on-surface)' }}>
              Terminal de Programación
            </Typography>
          </Box>
          <TextField
            fullWidth
            multiline
            rows={8}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Escribe tu código aquí..."
            variant="outlined"
            sx={{ 
              mb: 2,
              fontFamily: 'monospace',
              bgcolor: 'var(--surface)',
              border: showSuccess ? '2px solid var(--success-container)' : showError ? '2px solid var(--error-container)' : 'none',
              animation: showError ? 'shake 0.5s ease-in-out' : 'none',
              transition: 'all 0.3s ease'
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button
              variant="contained"
              onClick={handleCodeSubmit}
              startIcon={
                <Build sx={{ 
                  animation: showSuccess ? 'rotate360 1s linear' : 'none'
                }} />
              }
              sx={{ 
                bgcolor: showSuccess ? 'var(--success-container)' : showError ? 'var(--error-container)' : 'var(--primary)',
                transition: 'all 0.3s ease',
                transform: showSuccess ? 'scale(1.05)' : showError ? 'scale(0.95)' : 'scale(1)'
              }}
            >
              Ejecutar Código
            </Button>
            <Typography 
              sx={{ 
                color: currentRoom < rooms.length ? 'var(--text-secondary)' : 'var(--primary)',
                transform: showSuccess ? 'scale(1.1)' : 'scale(1)',
                transition: 'all 0.3s ease'
              }}
            >
              Sala {currentRoom} de {rooms.length}
            </Typography>
          </Box>
          {output && (
            <Fade in={true}>
              <Paper 
                sx={{ 
                  p: 2,
                  mt: 2,
                  bgcolor: output.includes('¡Correcto!') ? 'var(--success-container)' : 'var(--error-container)',
                  boxShadow: showSuccess ? '0 0 20px var(--success-container)' : showError ? '0 0 20px var(--error-container)' : 'none',
                  animation: showSuccess ? 'scale 0.3s ease' : showError ? 'shake 0.5s ease-in-out' : 'none',
                  transition: 'all 0.3s ease'
                }}
              >
                <Typography sx={{ color: 'var(--text-on-surface)' }}>
                  {output}
                </Typography>
              </Paper>
            </Fade>
          )}
        </Paper>
      </Box>
    </Fade>
  );
};

export default ConstructorMisterioso;