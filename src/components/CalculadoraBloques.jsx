import { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, IconButton, Tooltip, LinearProgress, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent } from '@mui/material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { Calculate, LightbulbOutlined, School, CheckCircle, RestartAlt } from '@mui/icons-material';

const CalculadoraBloques = ({ testMode = false }) => {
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

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination } = result;
    const sourceList = source.droppableId === 'disponibles' ? 'disponibles' : 'workspace';
    const destList = destination.droppableId === 'disponibles' ? 'disponibles' : 'workspace';

    const newBloques = { ...bloques };
    const [movedItem] = newBloques[sourceList].splice(source.index, 1);
    newBloques[destList].splice(destination.index, 0, movedItem);

    setBloques(newBloques);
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
                          if (!testMode) localStorage.setItem(`calculadoraTutorial_${currentUser?.id}`, 'completed');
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

        <DragDropContext onDragEnd={handleDragEnd}>
          <Box className="space-y-4">
            <Paper 
              className="p-4 min-h-[100px]"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Typography className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
                Bloques Disponibles
              </Typography>
              <Droppable droppableId="disponibles" direction="horizontal">
                {(provided) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="flex flex-wrap gap-2"
                  >
                    {bloques.disponibles.map((bloque, index) => (
                      <Draggable key={bloque.id} draggableId={bloque.id} index={index}>
                        {(provided) => (
                          <Paper
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 text-center w-12 cursor-move"
                            style={{
                              backgroundColor: bloque.type === 'numero' ? 'var(--primary)' : 'var(--secondary)',
                              color: 'white',
                              ...provided.draggableProps.style
                            }}
                          >
                            {bloque.content}
                          </Paper>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </Paper>

            <Paper 
              className="p-4 min-h-[100px]"
              style={{ backgroundColor: 'var(--surface-container)' }}
            >
              <Typography className="mb-2" style={{ color: 'var(--text-on-surface)' }}>
                Área de Trabajo
              </Typography>
              <Droppable droppableId="workspace" direction="horizontal">
                {(provided) => (
                  <Box
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="flex flex-wrap gap-2 min-h-[50px]"
                  >
                    {bloques.workspace.map((bloque, index) => (
                      <Draggable key={bloque.id} draggableId={bloque.id} index={index}>
                        {(provided) => (
                          <Paper
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="p-2 text-center w-12 cursor-move"
                            style={{
                              backgroundColor: bloque.type === 'numero' ? 'var(--primary)' : 'var(--secondary)',
                              color: 'white',
                              ...provided.draggableProps.style
                            }}
                          >
                            {bloque.content}
                          </Paper>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </Paper>

            <Box className="flex justify-between items-center">
              <Typography 
                variant="h5" 
                style={{ color: 'var(--text-on-surface)' }}
              >
                {resultado}
              </Typography>
              <Box className="space-x-2">
                <Button
                  variant="contained"
                  onClick={calcular}
                  style={{ backgroundColor: 'var(--primary)' }}
                  startIcon={<Calculate />}
                >
                  Calcular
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
          </Box>
        </DragDropContext>
      </Paper>
    </Box>
  );
};

export default CalculadoraBloques;