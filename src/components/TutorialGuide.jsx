import { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, Stepper, Step, StepLabel, IconButton, useMediaQuery } from '@mui/material';
import { Close, NavigateNext, NavigateBefore } from '@mui/icons-material';
import '../styles/tutorial.css';

const TutorialGuide = ({ onClose }) => {
  const [activeStep, setActiveStep] = useState(0);
  const isMobile = useMediaQuery('(max-width:640px)');
  const [overlayVisible, setOverlayVisible] = useState(true);

  const steps = [
    {
      title: 'Bienvenido a DevSolve',
      content: 'DevSolve es tu plataforma de aprendizaje personalizado para programación. Te ayudaremos a desarrollar tus habilidades a través de ejercicios prácticos, misiones y un sistema de logros.',
      highlight: '.logo',
    },
    {
      title: 'Dashboard',
      content: 'En el Dashboard encontrarás un resumen de tu progreso, incluyendo tu nivel actual, experiencia acumulada y racha de días consecutivos. También verás tus próximas actividades y logros recientes.',
      highlight: 'a[href="/"]',
    },
    {
      title: 'Actividades',
      content: 'La sección de Actividades contiene misiones y ejercicios prácticos. Las misiones son proyectos guiados que te ayudarán a aprender nuevos conceptos, mientras que los ejercicios son problemas cortos para practicar.',
      highlight: 'a[href="/actividades"]',
    },
    {
      title: 'Logros',
      content: 'Gana insignias y reconocimientos por completar misiones, mantener rachas y alcanzar hitos importantes en tu aprendizaje. ¡Cada logro te acerca más a convertirte en un mejor programador!',
      highlight: 'a[href="/logros"]',
    },
    {
      title: 'Estadísticas',
      content: 'Visualiza tu progreso a través del tiempo. Aquí podrás ver tu actividad diaria, las tecnologías que has aprendido y el tiempo dedicado a cada área de estudio.',
      highlight: 'a[href="/estadisticas"]',
    },
    {
      title: 'Foro',
      content: 'Conecta con otros estudiantes, comparte conocimientos y resuelve dudas en nuestra comunidad. El foro es el lugar perfecto para el aprendizaje colaborativo.',
      highlight: 'a[href="/foro"]',
    },
    {
      title: 'Asistente AI',
      content: 'Nuestro asistente de IA está disponible 24/7 para ayudarte con dudas de programación, sugerir recursos de aprendizaje y guiarte en tu camino de desarrollo.',
      highlight: '.ai-assistant-button',
    },
  ];

  useEffect(() => {
    const highlightElement = () => {
      // Remover highlight anterior
      document.querySelectorAll('.tutorial-highlight').forEach(el => {
        el.classList.remove('tutorial-highlight');
      });

      // Agregar nuevo highlight
      const element = document.querySelector(steps[activeStep].highlight);
      if (element) {
        element.classList.add('tutorial-highlight');
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    highlightElement();

    return () => {
      document.querySelectorAll('.tutorial-highlight').forEach(el => {
        el.classList.remove('tutorial-highlight');
      });
    };
  }, [activeStep]);

  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <>
      {overlayVisible && <div className="tutorial-overlay" />}
      <Box className="fixed inset-0 flex items-start md:items-center justify-center z-[1000] overflow-y-auto py-4 md:py-0">
        <Paper
          className="tutorial-dialog w-full max-w-2xl mx-2 md:mx-4 p-4 md:p-6 relative"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          {/* Header */}
          <Box className="flex justify-between items-center mb-4 md:mb-6">
            <Typography variant="h6" md:variant="h5" style={{ color: 'var(--text-on-surface)' }}>
              Tutorial de DevSolve
            </Typography>
            <IconButton onClick={handleSkip}>
              <Close />
            </IconButton>
          </Box>

          {/* Stepper */}
          <Stepper 
            activeStep={activeStep} 
            alternativeLabel 
            className="tutorial-stepper mb-6 md:mb-8"
            orientation={isMobile ? 'vertical' : 'horizontal'}
            sx={{
              '& .MuiStepLabel-label': {
                fontSize: isMobile ? '0.875rem' : '1rem'
              }
            }}
          >
            {steps.map((step, index) => (
              <Step key={index}>
                <StepLabel>{step.title}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Content */}
          <Box className="mb-6 md:mb-8 text-center">
            <Typography
              variant="subtitle1"
              md:variant="h6"
              className="mb-3 md:mb-4 font-semibold"
              style={{ color: 'var(--text-on-surface)' }}
            >
              {steps[activeStep].title}
            </Typography>
            <Typography
              variant="body2"
              md:variant="body1"
              style={{ color: 'var(--text-secondary)' }}
            >
              {steps[activeStep].content}
            </Typography>
          </Box>

          {/* Navigation */}
          <Box className="flex justify-between">
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
              startIcon={<NavigateBefore />}
            >
              Anterior
            </Button>
            <Button
              variant="contained"
              onClick={activeStep === steps.length - 1 ? handleSkip : handleNext}
              endIcon={activeStep === steps.length - 1 ? undefined : <NavigateNext />}
              style={{
                backgroundColor: 'var(--primary)',
                color: 'white',
              }}
            >
              {activeStep === steps.length - 1 ? 'Finalizar' : 'Siguiente'}
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default TutorialGuide;