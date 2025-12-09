import React, { useState, useEffect } from 'react';
import { Box, Stepper, Step, StepLabel, Typography, Paper, LinearProgress } from '@mui/material';
import { Rocket, Psychology, Engineering, Code } from '@mui/icons-material';
import LabRoom from './LabRoom';

const MisionLaboratorio = () => {
  const [currentRoom, setCurrentRoom] = useState(0);
  const [progress, setProgress] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const [startTime, setStartTime] = useState(null);
  const [score, setScore] = useState(0);

  const rooms = [
    {
      id: 1,
      title: 'Sala de Control Principal',
      description: 'Te encuentras en la sala de control principal del laboratorio. Las pantallas parpadean mostrando fragmentos de código. Para activar los sistemas principales, necesitas crear la clase base del robot.',
      hint: 'Crea una clase Robot con un constructor que inicialice las propiedades básicas como nombre y modelo.',
      validation: (code) => {
        return code.includes('class Robot') && 
               code.includes('constructor') && 
               code.includes('this.nombre') && 
               code.includes('this.modelo');
      }
    },
    {
      id: 2,
      title: 'Laboratorio de Pruebas',
      description: 'Has llegado al laboratorio de pruebas. Los prototipos de robots necesitan métodos para realizar acciones básicas. Implementa la funcionalidad de movimiento.',
      hint: 'Agrega un método mover() que utilice la energía del robot y actualice su posición.',
      validation: (code) => {
        return code.includes('mover') && 
               code.includes('this.energia') && 
               code.includes('this.posicion');
      }
    },
    {
      id: 3,
      title: 'Centro de Diagnóstico',
      description: 'En el centro de diagnóstico, los robots necesitan reportar su estado. Implementa un sistema de diagnóstico que muestre la información del robot.',
      hint: 'Crea un método diagnostico() que retorne un string con el estado actual del robot.',
      validation: (code) => {
        return code.includes('diagnostico') && 
               code.includes('return') && 
               code.includes('${this');
      }
    },
    {
      id: 4,
      title: 'Sala de Optimización',
      description: 'La última prueba requiere optimizar el consumo de energía. Implementa un sistema de gestión de energía eficiente.',
      hint: 'Crea un método optimizarEnergia() que ajuste el consumo según la actividad del robot.',
      validation: (code) => {
        return code.includes('optimizarEnergia') && 
               code.includes('if') && 
               code.includes('this.energia');
      }
    }
  ];

  useEffect(() => {
    if (currentRoom === 0) {
      setStartTime(Date.now());
    }
  }, [currentRoom]);

  const handleRoomComplete = (roomId) => {
    const timeSpent = (Date.now() - startTime) / 1000;
    const baseScore = 100;
    const timeBonus = Math.max(0, 300 - timeSpent) * 0.5;
    const roomScore = Math.round(baseScore + timeBonus);

    setScore(prevScore => prevScore + roomScore);
    setProgress((roomId / rooms.length) * 100);

    if (roomId < rooms.length) {
      setTimeout(() => setCurrentRoom(roomId), 1500);
    } else {
      // Misión completada
      handleMissionComplete();
    }
  };

  const handleMissionComplete = () => {
    // Aquí se puede agregar la lógica para guardar el progreso y las recompensas
    console.log('Misión completada con puntuación:', score);
  };

  return (
    <Box sx={{ 
      width: '100%', 
      height: '100vh', 
      backgroundColor: '#121212',
      color: '#ffffff',
      p: 3 
    }}>
      <Typography variant="h3" sx={{ mb: 3 }}>
        Misión: Constructor Misterioso
      </Typography>

      <Paper sx={{ 
        p: 2, 
        mb: 2, 
        backgroundColor: 'rgba(0,0,0,0.7)',
        color: '#00ff00' 
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography>Progreso de la Misión</Typography>
          <Typography>Puntuación: {score}</Typography>
        </Box>
        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ 
            mt: 1,
            '& .MuiLinearProgress-bar': {
              backgroundColor: '#00ff00'
            }
          }}
        />
      </Paper>

      <Stepper activeStep={currentRoom} sx={{ mb: 4 }}>
        {rooms.map((room, index) => (
          <Step key={room.id}>
            <StepLabel
              StepIconComponent={() => {
                const icons = [Rocket, Psychology, Engineering, Code];
                const Icon = icons[index];
                return <Icon sx={{ color: currentRoom >= index ? '#00ff00' : 'grey' }} />;
              }}
            >
              {room.title}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      {currentRoom < rooms.length && (
        <LabRoom
          room={rooms[currentRoom]}
          onComplete={handleRoomComplete}
        />
      )}
    </Box>
  );
};

export default MisionLaboratorio;