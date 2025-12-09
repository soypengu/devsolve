import { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, IconButton, Tooltip, LinearProgress, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent } from '@mui/material';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calculate, LightbulbOutlined, School, CheckCircle, RestartAlt } from '@mui/icons-material';

const SortableItem = ({ id, content, type }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: type === 'numero' ? 'var(--primary)' : 'var(--secondary)',
    color: 'white',
    padding: '8px',
    margin: '4px',
    borderRadius: '4px',
    cursor: 'move',
    width: '48px',
    textAlign: 'center',
    display: 'inline-block'
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {content}
    </div>
  );
};

const CalculadoraBloques = () => {
  const currentUser = JSON.parse(localStorage.getItem('user'));
  const [resultado, setResultado] = useState('');
  const [pasos, setPasos] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [bloques, setBloques] = useState({
    disponibles: [
      { id: 'num1', content: '5', type: 'numero' },
      { id: 'num2', content: '3', type: 'numero' },
      { id: 'suma', content: '+', type: 'operador' },
      { id: 'resta', content: '-', type: 'operador' },
      { id: 'multiplicacion', content: '×', type: 'operador' },
      { id: 'division', content: '÷', type: 'operador' }
    ],
    workspace: []
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const introSteps = [
    {
      label: 'Bienvenido a la Calculadora con Bloques',
      description: 'Aprenderás a realizar operaciones aritméticas básicas usando bloques que puedes arrastrar y soltar.',
      icon: <Calculate />
    },
    {
      label: 'Cómo Funciona',
      description: 'Arrastra los números y operadores desde la sección de bloques disponibles hasta el área de trabajo para crear tus operaciones.',
      icon: <School />
    },
    {
      label: '¡Comienza a Calcular!',
      description: 'Intenta crear una operación simple. Por ejemplo: 5 + 3. Cuando estés listo, presiona "Calcular" para ver el resultado.',
      icon: <CheckCircle />
    }
  ];

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (active.id !== over.id) {
      setBloques((bloques) => {
        const oldIndex = bloques.workspace.findIndex((item) => item.id === active.id);
        const newIndex = bloques.workspace.findIndex((item) => item.id === over.id);

        return {
          ...bloques,
          workspace: arrayMove(bloques.workspace, oldIndex, newIndex),
        };
      });
    }
  };

  const moverBloque = (id) => {
    const bloque = bloques.disponibles.find(b => b.id === id);
    if (bloque) {
      setBloques(prev => ({
        disponibles: prev.disponibles.filter(b => b.id !== id),
        workspace: [...prev.workspace, bloque]
      }));
    }
  };

  const calcular = () => {
    const expresion = bloques.workspace
      .map(bloque => bloque.content)
      .join('')
      .replace('×', '*')
      .replace('÷', '/');

    try {
      // eslint-disable-next-line no-eval
      const result = eval(expresion);
      setResultado(`Resultado: ${result}`);
      setPasos(prev => prev + 1);
    } catch (error) {
      setResultado('Error: Operación inválida');
    }
  };

  const reiniciar = () => {
    setBloques({
      disponibles: [
        { id: 'num1', content: '5', type: 'numero' },
        { id: 'num2', content: '3', type: 'numero' },
        { id: 'suma', content: '+', type: 'operador' },
        { id: 'resta', content: '-', type: 'operador' },
        { id: 'multiplicacion', content: '×', type: 'operador' },
        { id: 'division', content: '÷', type: 'operador' }
      ],
      workspace: []
    });
    setResultado('');
  };

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>
          Tutorial: Calculadora con Bloques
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
                          localStorage.setItem(`calculadoraTutorial_${currentUser?.id}`, 'completed');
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
          Calculadora con Bloques
        </Typography>

        <Box className="flex justify-between items-center mb-4">
          <Typography style={{ color: 'var(--text-secondary)' }}>
            Pasos completados: {pasos}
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
              Arrastra los números y operadores para crear una operación matemática.
              Por ejemplo: coloca un número, luego un operador y finalmente otro número.
            </Typography>
          </Paper>
        )}

        <DndContext 
          sensors={sensors} 
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Box className="space-y-4">
            <Paper 
              className="p-4 min-h-[100px]"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Typography className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
                Bloques Disponibles
              </Typography>
              <Box className="flex flex-wrap gap-2">
                {bloques.disponibles.map((bloque) => (
                  <div key={bloque.id} onClick={() => moverBloque(bloque.id)}>
                    <SortableItem {...bloque} />
                  </div>
                ))}
              </Box>
            </Paper>

            <Paper 
              className="p-4 min-h-[100px]"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Typography className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
                Área de Trabajo
              </Typography>
              <SortableContext 
                items={bloques.workspace.map(b => b.id)}
                strategy={rectSortingStrategy}
              >
                <Box className="flex flex-wrap gap-2 min-h-[50px]">
                  {bloques.workspace.map((bloque) => (
                    <SortableItem key={bloque.id} {...bloque} />
                  ))}
                </Box>
              </SortableContext>
            </Paper>

            <Box className="flex justify-between mt-4">
              <Button
                variant="contained"
                onClick={calcular}
                startIcon={<Calculate />}
                style={{ backgroundColor: 'var(--primary)' }}
                disabled={bloques.workspace.length < 3}
              >
                Calcular
              </Button>

              <Button
                variant="outlined"
                onClick={reiniciar}
                startIcon={<RestartAlt />}
                style={{ 
                  borderColor: 'var(--primary)',
                  color: 'var(--primary)'
                }}
              >
                Reiniciar
              </Button>
            </Box>

            {resultado && (
              <Typography 
                className="mt-4 text-xl font-bold"
                style={{ color: 'var(--text-on-surface)' }}
              >
                {resultado}
              </Typography>
            )}
          </Box>
        </DndContext>
      </Paper>
    </Box>
  );
};

export default CalculadoraBloques;