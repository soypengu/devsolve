import { useState } from 'react'
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, TextField } from '@mui/material'
import { LightbulbOutlined, School, CheckCircle, Code } from '@mui/icons-material'
import MissionHelp from './MissionHelp'

const ObjetosGame = ({ onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'))
  const [showIntro, setShowIntro] = useState(true)
  const [activeStep, setActiveStep] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [stars, setStars] = useState(0)

  const introSteps = [
    { label: 'Bienvenido a Objetos', description: 'Aprenderás a crear y utilizar objetos correctamente.', icon: <School /> },
    { label: 'Tu Objetivo', description: 'Define una clase y crea instancias con valores reales.', icon: <CheckCircle /> }
  ]

  const challenge = {
    title: 'Crear objetos válidos',
    description: 'Crea una clase Persona y dos objetos con nombre y edad.',
    hint: 'Usa class, constructor y new para crear los objetos.',
    validation: (code) => code.includes('class Persona') && code.includes('constructor') && code.includes('this.nombre') && code.includes('this.edad') && code.includes('new Persona')
  }

  const handleCodeSubmit = () => {
    if (challenge.validation(code)) {
      setStars(prev => prev + 3)
      setOutput('¡Correcto! Objetos creados.')
      setTimeout(() => { onComplete?.() }, 1200)
    } else {
      setOutput('Intenta de nuevo. Revisa la pista.')
    }
  }

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>Tutorial: Objetos</DialogTitle>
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
                    <Button variant="contained" onClick={() => { if (index === introSteps.length - 1) { setShowIntro(false); localStorage.setItem(`objetosTutorial_${currentUser?.id}`, 'completed') } else { setActiveStep(prev => prev + 1) } }} sx={{ mt: 1, mr: 1 }} style={{ backgroundColor: 'var(--primary)' }}>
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
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>Objetos</Typography>
        <MissionHelp
          overviewTitle="Descripción de la misión"
          overviewText="Define una clase Persona y crea objetos reales que representen personas con nombre y edad. Practicarás cómo instanciar objetos y asignarles valores."
          steps={[
            'Definir la clase Persona',
            'Crear el constructor con nombre y edad',
            'Instanciar dos objetos Persona',
            'Verificar que los objetos contienen los datos'
          ]}
          tips={[
            'Usa class para definir la estructura',
            'El constructor recibe parámetros y asigna a this',
            'Crea instancias con new y pasa valores reales'
          ]}
          checks={[
            { tip: 'Existe la clase Persona', test: c => c.includes('class Persona') },
            { tip: 'Constructor asigna nombre y edad', test: c => c.includes('constructor') && c.includes('this.nombre') && c.includes('this.edad') },
            { tip: 'Se crean objetos con new Persona', test: c => c.includes('new Persona') }
          ]}
          code={code}
          setCode={setCode}
          template={`class Persona {
  constructor(nombre, edad) {
    this.nombre = nombre;
    this.edad = edad;
  }
}

const p1 = new Persona('Ana', 22);
const p2 = new Persona('Luis', 30);`}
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

export default ObjetosGame
