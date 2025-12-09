import { useState } from 'react'
import { Box, Paper, Typography, RadioGroup, FormControlLabel, Radio, Button, TextField } from '@mui/material'

export default function QuizGame({ preguntas, tema, onComplete }) {
  const [respuestas, setRespuestas] = useState({})
  const [code, setCode] = useState('')

  const setRespuesta = (id, val) => setRespuestas(prev => ({ ...prev, [id]: val }))
  const completo = preguntas.every(q => respuestas[q.id] === q.correcta)

  const imprimir = async () => {
    try {
      const r = await fetch(`/api/misiones/java/${tema}`)
      const j = await r.json()
      setCode(j.data.code)
      if (completo && typeof onComplete === 'function') onComplete()
    } catch {}
  }

  return (
    <Box className="space-y-4">
      {preguntas.map(q => (
        <Paper key={q.id} className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          <Typography style={{ color: 'var(--text-on-surface)' }}>{q.texto}</Typography>
          <RadioGroup value={respuestas[q.id] || ''} onChange={e => setRespuesta(q.id, e.target.value)}>
            {q.opciones.map(op => (
              <FormControlLabel key={op} value={op} control={<Radio />} label={op} />
            ))}
          </RadioGroup>
        </Paper>
      ))}
      <Box className="flex gap-2">
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={imprimir} disabled={!completo}>Verificar y mostrar código</Button>
      </Box>
      {code && <TextField fullWidth multiline minRows={8} value={code} placeholder="Código Java" />}
    </Box>
  )
}
