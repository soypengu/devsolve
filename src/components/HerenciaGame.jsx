import { useState } from 'react'
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, TextField } from '@mui/material'
import { LightbulbOutlined, School, CheckCircle, Code } from '@mui/icons-material'
import MissionHelp from './MissionHelp'

const HerenciaGame = ({ onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'))
  const [showIntro, setShowIntro] = useState(true)
  const [activeStep, setActiveStep] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [stars, setStars] = useState(0)

  const introSteps = [
    { label: 'Bienvenido a Herencia', description: 'Aprenderás a crear jerarquías usando herencia.', icon: <School /> },
    { label: 'Tu Objetivo', description: 'Define una clase base y una derivada que extienda la base.', icon: <CheckCircle /> }
  ]

  const challenge = {
    title: 'Crear herencia clásica',
    description: 'Crea una clase Animal con método hablar() y una clase Perro que extienda Animal y sobreescriba hablar().',
    hint: 'Usa extends y define hablar() en ambas clases.',
    validation: (code) => code.includes('class Animal') && code.includes('hablar') && code.includes('class Perro') && code.includes('extends Animal')
  }

  const handleCodeSubmit = () => {
    if (challenge.validation(code)) {
      setStars(prev => prev + 3)
      setOutput('¡Correcto! Herencia implementada.')
      setTimeout(() => { onComplete?.() }, 1200)
    } else {
      setOutput('Intenta de nuevo. Revisa la pista.')
    }
  }

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>Tutorial: Herencia</DialogTitle>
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
                    <Button variant="contained" onClick={() => { if (index === introSteps.length - 1) { setShowIntro(false); localStorage.setItem(`herenciaTutorial_${currentUser?.id}`, 'completed') } else { setActiveStep(prev => prev + 1) } }} sx={{ mt: 1, mr: 1 }} style={{ backgroundColor: 'var(--primary)' }}>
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
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>Herencia</Typography>
        <MissionHelp
          overviewTitle="Descripción de la misión"
          overviewText="Construye una jerarquía de clases usando herencia. Define Animal con un comportamiento básico y una subclase Perro que herede y sobreescriba el comportamiento."
          steps={[
            'Crear clase base Animal',
            'Definir método hablar() en Animal',
            'Crear clase Perro que extienda Animal',
            'Sobrescribir hablar() en Perro'
          ]}
          tips={[
            'Usa extends para heredar',
            'La subclase puede redefinir métodos (override)'
          ]}
          checks={[
            { tip: 'Clase Animal creada', test: c => c.includes('class Animal') },
            { tip: 'Método hablar en Animal', test: c => c.includes('hablar') },
            { tip: 'Clase Perro extiende Animal', test: c => c.includes('class Perro') && c.includes('extends Animal') }
          ]}
          code={code}
          setCode={setCode}
          template={`class Animal {
  hablar() {
    return '...';
  }
}

class Perro extends Animal {
  hablar() {
    return 'Guau';
  }
}`}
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

export default HerenciaGame
