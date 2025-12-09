import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, IconButton, TextField, Dialog, Tooltip, Fade } from '@mui/material';
import { LightbulbOutlined, Terminal, Code, Engineering, Psychology } from '@mui/icons-material';

const LabRoom = ({ room, onComplete, onHint }) => {
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [interactiveElements, setInteractiveElements] = useState([]);

  useEffect(() => {
    // Generar elementos interactivos aleatorios para cada sala
    const elements = generateRoomElements(room.id);
    setInteractiveElements(elements);
  }, [room.id]);

  const generateRoomElements = (roomId) => {
    // Elementos específicos para cada sala
    const elements = [
      {
        id: 'terminal',
        type: 'device',
        icon: <Terminal />,
        position: { x: '20%', y: '60%' },
        tooltip: 'Terminal del Sistema'
      },
      {
        id: 'blueprint',
        type: 'document',
        icon: <Engineering />,
        position: { x: '70%', y: '30%' },
        tooltip: 'Planos del Robot'
      },
      {
        id: 'notes',
        type: 'document',
        icon: <Psychology />,
        position: { x: '40%', y: '40%' },
        tooltip: 'Notas del Científico'
      }
    ];

    return elements;
  };

  const handleElementClick = (element) => {
    switch(element.type) {
      case 'device':
        setTerminalOutput('Terminal activada. Esperando entrada de código...');
        break;
      case 'document':
        showDocumentContent(element.id);
        break;
      default:
        break;
    };
  };

  const showDocumentContent = (elementId) => {
    let content = '';
    switch(elementId) {
      case 'blueprint':
        content = 'Diseño del Robot:\n- Sistema de energía principal\n- Módulo de control central\n- Interfaz de comunicación';
        break;
      case 'notes':
        content = 'Notas encontradas:\n"La clave está en la estructura de clases..."\n"El constructor debe inicializar las propiedades básicas..."';
        break;
      default:
        content = 'Documento dañado o ilegible';
    }
    setTerminalOutput(content);
  };

  const handleTerminalSubmit = () => {
    try {
      if (room.validation(terminalInput)) {
        setShowSuccess(true);
        setTerminalOutput('¡Código aceptado! Sistemas respondiendo...');
        setTimeout(() => onComplete(room.id), 1500);
      } else {
        setTerminalOutput('Error: El código no cumple con los requisitos esperados.');
      }
    } catch (error) {
      setTerminalOutput(`Error de compilación: ${error.message}`);
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', p: 2 }}>
      <Typography variant="h4" sx={{ mb: 2 }}>
        {room.title}
      </Typography>
      
      <Paper 
        elevation={3} 
        sx={{
          p: 2,
          mb: 2,
          backgroundColor: 'rgba(0,0,0,0.8)',
          color: '#00ff00'
        }}
      >
        <Typography>{room.description}</Typography>
      </Paper>

      {/* Elementos interactivos */}
      {interactiveElements.map((element) => (
        <Tooltip key={element.id} title={element.tooltip}>
          <IconButton
            sx={{
              position: 'absolute',
              left: element.position.x,
              top: element.position.y,
              color: '#00ff00',
              '&:hover': {
                transform: 'scale(1.1)',
                color: '#00ff88'
              }
            }}
            onClick={() => handleElementClick(element)}
          >
            {element.icon}
          </IconButton>
        </Tooltip>
      ))}

      {/* Terminal */}
      <Paper 
        elevation={3}
        sx={{
          position: 'absolute',
          bottom: 20,
          left: 20,
          right: 20,
          p: 2,
          backgroundColor: 'rgba(0,0,0,0.9)',
          color: '#00ff00',
          fontFamily: 'monospace'
        }}
      >
        <Typography sx={{ mb: 1 }}>{terminalOutput}</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                color: '#00ff00',
                '& fieldset': {
                  borderColor: '#00ff00',
                },
                '&:hover fieldset': {
                  borderColor: '#00ff88',
                },
              },
            }}
          />
          <Button
            variant="contained"
            onClick={handleTerminalSubmit}
            sx={{
              backgroundColor: '#00ff00',
              color: 'black',
              '&:hover': {
                backgroundColor: '#00ff88',
              },
            }}
          >
            Ejecutar
          </Button>
          <IconButton
            onClick={() => setShowHint(true)}
            sx={{ color: '#00ff00' }}
          >
            <LightbulbOutlined />
          </IconButton>
        </Box>
      </Paper>

      {/* Diálogo de Pista */}
      <Dialog open={showHint} onClose={() => setShowHint(false)}>
        <Box sx={{ p: 2, backgroundColor: '#1a1a1a', color: '#00ff00' }}>
          <Typography variant="h6">Pista</Typography>
          <Typography>{room.hint}</Typography>
        </Box>
      </Dialog>

      {/* Animación de Éxito */}
      <Fade in={showSuccess}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            color: '#00ff00',
            zIndex: 1000
          }}
        >
          <Typography variant="h4">¡Código Aceptado!</Typography>
          <Code sx={{ fontSize: 60 }} />
        </Box>
      </Fade>
    </Box>
  );
};

export default LabRoom;