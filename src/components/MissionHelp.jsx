import { useState } from 'react'
import { Paper, Box, Typography, Button, Stepper, Step, StepLabel, List, ListItem, ListItemText } from '@mui/material'

const MissionHelp = ({ overviewTitle, overviewText, steps = [], tips = [], checks = [], code, setCode, template, solverCode }) => {
  const [stepIndex, setStepIndex] = useState(0)
  const [showTemplate, setShowTemplate] = useState(false)

  const runChecks = () => {
    return checks.map(c => ({ tip: c.tip, ok: c.test ? !!c.test(code || '') : false }))
  }

  const dynamic = runChecks()

  return (
    <Paper sx={{ p: 2, mb: 3, bgcolor: 'var(--surface-container)' }}>
      <Typography variant="h6" sx={{ color: 'var(--text-on-surface)', mb: 1 }}>{overviewTitle}</Typography>
      <Typography sx={{ color: 'var(--text-secondary)', mb: 2 }}>{overviewText}</Typography>
      {steps.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ color: 'var(--text-on-surface)', mb: 1 }}>Guía paso a paso</Typography>
          <Stepper activeStep={stepIndex} alternativeLabel>
            {steps.map((s, i) => (
              <Step key={i}>
                <StepLabel>{s}</StepLabel>
              </Step>
            ))}
          </Stepper>
          <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
            <Button variant="outlined" onClick={() => setStepIndex(i => Math.max(0, i - 1))}>Anterior</Button>
            <Button variant="contained" onClick={() => setStepIndex(i => Math.min(steps.length - 1, i + 1))} sx={{ bgcolor: 'var(--primary)' }}>Siguiente</Button>
          </Box>
        </Box>
      )}
      {tips.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ color: 'var(--text-on-surface)', mb: 1 }}>Consejos</Typography>
          <List>
            {tips.map((t, i) => (
              <ListItem key={i} sx={{ py: 0 }}>
                <ListItemText primary={t} primaryTypographyProps={{ sx: { color: 'var(--text-secondary)' } }} />
              </ListItem>
            ))}
          </List>
        </Box>
      )}
      {checks.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ color: 'var(--text-on-surface)', mb: 1 }}>Progreso en esta misión</Typography>
          <List>
            {dynamic.map((d, i) => (
              <ListItem key={i} sx={{ py: 0 }}>
                <ListItemText primary={d.tip} primaryTypographyProps={{ sx: { color: d.ok ? 'var(--success)' : 'var(--error)' } }} />
              </ListItem>
            ))}
          </List>
        </Box>
      )}
      {template && (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" onClick={() => setShowTemplate(s => !s)}>{showTemplate ? 'Ocultar plantilla' : 'Ver plantilla'}</Button>
          <Button variant="contained" sx={{ bgcolor: 'var(--primary)' }} onClick={() => setCode && setCode(template)}>Insertar plantilla</Button>
        </Box>
      )}
      {showTemplate && (
        <Box sx={{ mt: 2 }}>
          <Paper sx={{ p: 2, bgcolor: 'var(--surface)' }}>
            <Typography sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text-on-surface)' }}>{template}</Typography>
          </Paper>
        </Box>
      )}
      {solverCode && (
        <Box sx={{ mt: 2 }}>
          <Typography sx={{ color: 'var(--text-secondary)' }}>
            Si necesitas ayuda extra, toca cuidadosamente la palabra{' '}
            <span
              onClick={() => setCode && setCode(solverCode)}
              style={{ cursor: 'text', color: 'var(--text-secondary)' }}
            >
              avanzar
            </span>
            .
          </Typography>
        </Box>
      )}
    </Paper>
  )
}

export default MissionHelp
