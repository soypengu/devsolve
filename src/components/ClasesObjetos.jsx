import { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent } from '@mui/material';
import { LightbulbOutlined, School, CheckCircle, Engineering, Psychology, Code, RestartAlt } from '@mui/icons-material';

const ClasesObjetos = ({ testMode = false, onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const [showIntro, setShowIntro] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);

  const introSteps = [
    {
      label: 'Bienvenido al Laboratorio de Clases y Objetos',
      description: 'En esta misión, aprenderás a crear y utilizar clases y objetos en Java a través de desafíos interactivos.',
      icon: <School />
    },
    {
      label: 'Tu Objetivo',
      description: 'Deberás ayudar a construir un sistema de gestión de una biblioteca virtual creando clases y objetos.',
      icon: <Engineering />
    },
    {
      label: 'Mecánicas del Juego',
      description: 'Completa los desafíos escribiendo código Java. Gana estrellas por soluciones eficientes y puntos por cada desafío superado.',
      icon: <Psychology />
    },
    {
      label: '¡Comienza la Aventura!',
      description: 'Cada desafío te acercará más a ser un experto en Programación Orientada a Objetos. ¿Estás listo?',
      icon: <CheckCircle />
    }
  ];

  const challenges = [
    {
      id: 1,
      title: 'Creando la Clase Libro',
      description: 'Crea una clase Libro con atributos título, autor y año de publicación.',
      hint: 'Una clase se define usando la palabra clave class seguida del nombre. Los atributos son variables dentro de la clase.',
      expectedCode: `class Libro {
    String titulo;
    String autor;
    int añoPublicacion;

    public Libro(String titulo, String autor, int añoPublicacion) {
        this.titulo = titulo;
        this.autor = autor;
        this.añoPublicacion = añoPublicacion;
    }
}`,
      validation: (code) => {
        return code.includes('class Libro') && 
               code.includes('String titulo') && 
               code.includes('String autor') && 
               code.includes('añoPublicacion');
      }
    },
    {
      id: 2,
      title: 'Métodos de la Clase',
      description: 'Agrega métodos para obtener y modificar los atributos del libro (getters y setters).',
      hint: 'Los métodos getter comienzan con get y retornan el valor. Los setters comienzan con set y modifican el valor.',
      expectedCode: `public String getTitulo() {
    return titulo;
}

public void setTitulo(String titulo) {
    this.titulo = titulo;
}`,
      validation: (code) => {
        return code.includes('getTitulo') && 
               code.includes('setTitulo') && 
               code.includes('return');
      }
    },
    {
      id: 3,
      title: 'Creando Objetos',
      description: 'Crea dos objetos de la clase Libro con diferentes valores.',
      hint: 'Para crear un objeto, usa la palabra clave new seguida del constructor de la clase.',
      expectedCode: `Libro libro1 = new Libro("Don Quijote", "Miguel de Cervantes", 1605);
Libro libro2 = new Libro("Cien años de soledad", "Gabriel García Márquez", 1967);`,
      validation: (code) => {
        return code.includes('new Libro') && 
               code.includes('libro1') && 
               code.includes('libro2');
      }
    }
  ];

  const handleCodeSubmit = () => {
    const challenge = challenges[currentChallenge];
    if (challenge.validation(code)) {
      const earnedStars = calculateStars();
      setStars(prev => prev + earnedStars);
      setScore(prev => prev + 100);
      setOutput('¡Correcto! Has completado el desafío.');
      
      if (currentChallenge < challenges.length - 1) {
        setTimeout(() => {
          setCurrentChallenge(prev => prev + 1);
          setCode('');
          setOutput('');
        }, 2000);
      } else {
        handleMissionComplete();
      }
    } else {
      setOutput('Intenta de nuevo. Revisa la pista si necesitas ayuda.');
    }
  };

  const calculateStars = () => {
    // Lógica para calcular estrellas basada en eficiencia y tiempo
    return 1;
  };

  const handleMissionComplete = () => {
    if (!testMode) {
      const totalExp = stars * 100;
      const updatedUser = {
        ...currentUser,
        experiencia: (currentUser.experiencia || 0) + totalExp
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    if (typeof onComplete === 'function') onComplete();
  };

  const reiniciar = () => {
    setCode('');
    setOutput('');
    setCurrentChallenge(0);
    setScore(0);
    setStars(0);
  };

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
          Tutorial: Clases y Objetos
        </DialogTitle>
        <DialogContent style={{ backgroundColor: 'var(--surface)' }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {introSteps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box className="flex items-center justify-center w-8 h-8 rounded-full bg-primary">
                      {step.icon}
                    </Box>
                  )}
                >
                  <Typography style={{ color: 'var(--text-on-surface)' }}>{step.label}</Typography>
                </StepLabel>
                <StepContent>
                  <Typography style={{ color: 'var(--text-secondary)' }}>{step.description}</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Button
                      variant="contained"
                      onClick={() => {
                        if (index === introSteps.length - 1) {
                          setShowIntro(false);
                          if (!testMode) localStorage.setItem(`clasesObjetosTutorial_${currentUser?.id}`, 'completed');
                        } else {
                          setActiveStep(prev => prev + 1);
                        }
                      }}
                      sx={{ mt: 1, mr: 1 }}
                      style={{ backgroundColor: 'var(--primary)' }}
                    >
                      {index === introSteps.length - 1 ? '¡Empezar!' : 'Continuar'}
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
    <Box className="space-y-6 p-4">
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>
          Laboratorio de Clases y Objetos
        </Typography>

        <Box className="flex justify-between items-center mb-4">
          <Typography style={{ color: 'var(--text-secondary)' }}>
            Puntuación: {score} | Estrellas: {stars}
          </Typography>
          <Tooltip title="Mostrar pista">
            <IconButton onClick={() => setShowHint(!showHint)}>
              <LightbulbOutlined style={{ color: 'var(--primary)' }} />
            </IconButton>
          </Tooltip>
        </Box>

        {showHint && (
          <Paper className="p-4 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography style={{ color: 'var(--text-on-surface)' }}>
              {challenges[currentChallenge].hint}
            </Typography>
          </Paper>
        )}

        <Paper className="p-4 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          <Typography variant="h6" className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
            Desafío {currentChallenge + 1}: {challenges[currentChallenge].title}
          </Typography>
          <Typography style={{ color: 'var(--text-secondary)' }} className="mb-4">
            {challenges[currentChallenge].description}
          </Typography>
          <Typography style={{ color: 'var(--text-secondary)' }} className="mb-2">
            Si necesitas ayuda extra, toca cuidadosamente la palabra{' '}
            <span
              onClick={() => setCode(challenges[currentChallenge].expectedCode)}
              style={{ cursor: 'text', color: 'var(--text-secondary)' }}
            >
              avanzar
            </span>
            .
          </Typography>

          <Box className="mb-4">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-48 p-4 font-mono text-sm"
              style={{
                backgroundColor: 'var(--surface-variant)',
                color: 'var(--text-on-surface)',
                border: '1px solid var(--outline)',
                borderRadius: '4px'
              }}
              placeholder="Escribe tu código aquí..."
            />
          </Box>

          <Box className="flex justify-between items-center">
            <Typography 
              style={{ 
                color: output.includes('¡Correcto!') ? 'var(--success)' : 'var(--error)'
              }}
            >
              {output}
            </Typography>
            <Box className="space-x-2">
              <Button
                variant="contained"
                onClick={handleCodeSubmit}
                style={{ backgroundColor: 'var(--primary)' }}
                startIcon={<Code />}
              >
                Ejecutar
              </Button>
              <Button
                variant="outlined"
                onClick={reiniciar}
                style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}
                startIcon={<RestartAlt />}
              >
                Reiniciar
              </Button>
            </Box>
          </Box>
        </Paper>
      </Paper>
    </Box>
  );
};

export default ClasesObjetos;
