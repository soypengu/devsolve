import { useState } from 'react'
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, TextField } from '@mui/material'
import { LightbulbOutlined, School, CheckCircle, Code } from '@mui/icons-material'
import MissionHelp from './MissionHelp'

const PolimorfismoGame = ({ onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'))
  const [showIntro, setShowIntro] = useState(true)
  const [activeStep, setActiveStep] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [stars, setStars] = useState(0)

  const introSteps = [
    { label: 'Bienvenido a Polimorfismo', description: 'Aprenderás a usar la misma interfaz para diferentes comportamientos.', icon: <School /> },
    { label: 'Tu Objetivo', description: 'Define una función que acepte Animal y muestre hablar() diferente según la instancia.', icon: <CheckCircle /> }
  ]

  const challenge = {
    title: 'Demostrar polimorfismo',
    description: 'Crea dos clases que compartan una interfaz común y una función que llame hablar() mostrando comportamientos distintos.',
    hint: 'Usa una clase base o interfaz y sobreescribe hablar() en derivadas.',
    validation: (code) => code.includes('hablar') && (code.includes('extends') || code.includes('implements')) && code.match(/class\s+\w+/)
  }

  const handleCodeSubmit = () => {
    if (challenge.validation(code)) {
      setStars(prev => prev + 3)
      setOutput('¡Correcto! Polimorfismo demostrado.')
      setTimeout(() => { onComplete?.() }, 1200)
    } else {
      setOutput('Intenta de nuevo. Revisa la pista.')
    }
  }

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>Tutorial: Polimorfismo</DialogTitle>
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
                    <Button variant="contained" onClick={() => { if (index === introSteps.length - 1) { setShowIntro(false); localStorage.setItem(`polimorfismoTutorial_${currentUser?.id}`, 'completed') } else { setActiveStep(prev => prev + 1) } }} sx={{ mt: 1, mr: 1 }} style={{ backgroundColor: 'var(--primary)' }}>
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
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>Polimorfismo</Typography>
        <MissionHelp
          overviewTitle="Descripción de la misión"
          overviewText="Demuestra polimorfismo: distintas clases comparten una interfaz común, pero ejecutan comportamientos distintos al invocar el mismo método."
          steps={[
            'Definir una interfaz o clase base',
            'Crear dos clases que la implementen/hereden',
            'Sobrescribir el método común',
            'Invocar el método y observar resultados distintos'
          ]}
          tips={[
            'Puedes usar herencia (extends) o interfaces (implements)',
            'El método común debe existir en ambas clases'
          ]}
          checks={[
            { tip: 'Existe método común (hablar)', test: c => c.includes('hablar') },
            { tip: 'Uso de extends o implements', test: c => c.includes('extends') || c.includes('implements') },
            { tip: 'Definidas dos clases', test: c => (c.match(/class\s+\w+/g) || []).length >= 2 }
          ]}
          code={code}
          setCode={setCode}
          template={`class Animal { hablar() { return '...'; } }
class Gato extends Animal { hablar() { return 'Miau'; } }
class Vaca extends Animal { hablar() { return 'Muuu'; } }`}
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

export default PolimorfismoGame
