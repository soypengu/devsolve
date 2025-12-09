import { useState } from 'react'
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, TextField } from '@mui/material'
import { LightbulbOutlined, School, CheckCircle, Code } from '@mui/icons-material'
import MissionHelp from './MissionHelp'

const ExcepcionesGame = ({ onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'))
  const [showIntro, setShowIntro] = useState(true)
  const [activeStep, setActiveStep] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [stars, setStars] = useState(0)

  const introSteps = [
    { label: 'Bienvenido a Excepciones', description: 'Aprenderás a controlar errores con try/catch.', icon: <School /> },
    { label: 'Tu Objetivo', description: 'Usa try/catch para capturar una excepción y mostrar un mensaje.', icon: <CheckCircle /> }
  ]

  const challenge = {
    title: 'Manejar excepciones',
    description: 'Escribe un bloque try/catch que capture ArithmeticException y muestre un mensaje.',
    hint: 'Usa try { ... } catch (Exception e) { ... }',
    validation: (code) => code.includes('try') && code.includes('catch')
  }

  const handleCodeSubmit = () => {
    if (challenge.validation(code)) {
      setStars(prev => prev + 3)
      setOutput('¡Correcto! Excepción controlada.')
      setTimeout(() => { onComplete?.() }, 1200)
    } else {
      setOutput('Intenta de nuevo. Revisa la pista.')
    }
  }

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>Tutorial: Excepciones</DialogTitle>
        <DialogContent style={{ backgroundColor: 'var(--surface)' }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {introSteps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel StepIconComponent={() => (<Box className="flex items-center justify-center w-8 h-8 rounded-full bg-primary">{step.icon}</Box>)}>
                  <Typography style={{ color: 'var(--text-on-surface)' }}>{step.label}</Typography>
                </StepLabel>
                <StepContent>
                  <Typography style={{ color: 'var(--text-secondary)' }}>{step.description}</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Button variant="contained" onClick={() => { if (index === introSteps.length - 1) { setShowIntro(false); localStorage.setItem(`excepcionesTutorial_${currentUser?.id}`, 'completed') } else { setActiveStep(prev => prev + 1) } }} sx={{ mt: 1, mr: 1 }} style={{ backgroundColor: 'var(--primary)' }}>
                      {index === introSteps.length - 1 ? '¡Empezar!' : 'Continuar'}
                    </Button>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Box className="space-y-6 p-4">
      <Paper className="p-6 rounded-xl" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>Excepciones</Typography>
        <MissionHelp
          overviewTitle="Descripción de la misión"
          overviewText="Captura y maneja errores de ejecución con bloques try/catch para mantener el programa estable."
          steps={[
            'Escribir bloque try',
            'Provocar o simular una excepción',
            'Capturar la excepción en catch',
            'Mostrar un mensaje informativo'
          ]}
          tips={[
            'El orden es try luego catch',
            'Puedes usar finally si necesitas liberar recursos'
          ]}
          checks={[
            { tip: 'Bloque try presente', test: c => c.includes('try') },
            { tip: 'Bloque catch presente', test: c => c.includes('catch') }
          ]}
          code={code}
          setCode={setCode}
          template={`try { int x = 5 / 0; } catch (Exception e) { System.out.println("Error"); }`}
        />
        <Box className="flex justify-between items-center mb-4">
          <Typography style={{ color: 'var(--text-secondary)' }}>Estrellas: {stars}</Typography>
          <Tooltip title="Mostrar pista"><IconButton onClick={() => setShowHint(!showHint)}><LightbulbOutlined style={{ color: 'var(--primary)' }} /></IconButton></Tooltip>
        </Box>
        {showHint && (
          <Paper className="p-4 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography style={{ color: 'var(--text-on-surface)' }}>{challenge.hint}</Typography>
          </Paper>
        )}
        <Paper className="p-4 mb-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          <Typography variant="h6" className="mb-2" style={{ color: 'var(--text-on-surface)' }}>{challenge.title}</Typography>
          <Typography style={{ color: 'var(--text-secondary)' }} className="mb-4">{challenge.description}</Typography>
          <TextField fullWidth multiline rows={10} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Escribe tu código aquí..." />
          <Box className="flex justify-between items-center mt-3">
            <Typography style={{ color: output.includes('¡Correcto!') ? 'var(--success)' : 'var(--error)' }}>{output}</Typography>
            <Button variant="contained" onClick={handleCodeSubmit} style={{ backgroundColor: 'var(--primary)' }} startIcon={<Code />}>Ejecutar</Button>
          </Box>
        </Paper>
      </Paper>
    </Box>
  )
}

export default ExcepcionesGame
