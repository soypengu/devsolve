import { useState } from 'react'
import { Box, Typography, Paper, Button, IconButton, Tooltip, Dialog, DialogContent, DialogTitle, Stepper, Step, StepLabel, StepContent, TextField } from '@mui/material'
import { LightbulbOutlined, School, CheckCircle, Code } from '@mui/icons-material'
import MissionHelp from './MissionHelp'

const InterfacesGame = ({ onComplete }) => {
  const currentUser = JSON.parse(localStorage.getItem('user'))
  const [showIntro, setShowIntro] = useState(true)
  const [activeStep, setActiveStep] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [code, setCode] = useState('')
  const [output, setOutput] = useState('')
  const [stars, setStars] = useState(0)

  const introSteps = [
    { label: 'Bienvenido a Interfaces', description: 'Aprenderás a definir contratos con interfaces.', icon: <School /> },
    { label: 'Tu Objetivo', description: 'Define una interfaz y una clase que la implemente.', icon: <CheckCircle /> }
  ]

  const challenge = {
    title: 'Definir interfaz e implementación',
    description: 'Crea una interfaz Operable con método operar() y una clase Calculadora que implemente Operable.',
    hint: 'Usa interface y implements, define operar().',
    validation: (code) => code.includes('interface Operable') && code.includes('operar') && code.includes('class Calculadora') && code.includes('implements Operable')
  }

  const handleCodeSubmit = () => {
    if (challenge.validation(code)) {
      setStars(prev => prev + 3)
      setOutput('¡Correcto! Interfaz implementada.')
      setTimeout(() => { onComplete?.() }, 1200)
    } else {
      setOutput('Intenta de nuevo. Revisa la pista.')
    }
  }

  if (showIntro) {
    return (
      <Dialog open={showIntro} maxWidth="sm" fullWidth>
        <DialogTitle style={{ backgroundColor: 'var(--surface)', color: 'var(--text-on-surface)' }}>Tutorial: Interfaces</DialogTitle>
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
                    <Button variant="contained" onClick={() => { if (index === introSteps.length - 1) { setShowIntro(false); localStorage.setItem(`interfacesTutorial_${currentUser?.id}`, 'completed') } else { setActiveStep(prev => prev + 1) } }} sx={{ mt: 1, mr: 1 }} style={{ backgroundColor: 'var(--primary)' }}>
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
        <Typography variant="h4" className="mb-4" style={{ color: 'var(--text-on-surface)' }}>Interfaces</Typography>
        <MissionHelp
          overviewTitle="Descripción de la misión"
          overviewText="Define una interfaz como contrato y crea una clase que la implemente. El objetivo es separar la especificación del comportamiento de su implementación concreta."
          steps={[
            'Declarar interfaz con método',
            'Crear clase que implementa la interfaz',
            'Proveer cuerpo del método',
            'Usar la clase vía referencia de interfaz'
          ]}
          tips={[
            'El nombre del método en la interfaz debe coincidir en la clase',
            'La implementación debe respetar la firma del método'
          ]}
          checks={[
            { tip: 'Interfaz declarada', test: c => c.includes('interface') },
            { tip: 'Clase Calculadora implementa Operable', test: c => c.includes('class') && c.includes('implements') },
            { tip: 'Método operar definido', test: c => c.includes('operar') }
          ]}
          code={code}
          setCode={setCode}
          template={`interface Operable { operar(); }
class Calculadora implements Operable {
  operar() { return 1 + 1; }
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

export default InterfacesGame
