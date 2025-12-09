import { useEffect, useState } from 'react'
import { Box, Typography, TextField, Button } from '@mui/material'

export default function TerminalGame({ tema, onComplete }) {
  const [code, setCode] = useState('')
  const [nombre, setNombre] = useState('Axel')
  const [salida, setSalida] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const r = await fetch(`/api/misiones/java/${tema}`)
        const j = await r.json()
        setCode(j.data.code)
      } catch {}
    })()
  }, [tema])

  const imprimir = () => {
    const c = code.replace(/Axel/g, nombre)
    setSalida(c)
  }

  const finalizar = () => {
    if (typeof onComplete === 'function') onComplete()
  }

  return (
    <Box className="space-y-3">
      <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>Ingresa un nombre y genera el código Java</Typography>
      <Box className="flex gap-2">
        <TextField label="Nombre" value={nombre} onChange={e => setNombre(e.target.value)} style={{ backgroundColor: 'var(--surface-container)' }} />
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={imprimir} disabled={!nombre}>Verificar y mostrar código</Button>
      </Box>
      {salida && <TextField fullWidth multiline minRows={8} value={salida} placeholder="Código Java" />}
      <Box className="flex justify-end">
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={finalizar} disabled={!salida}>Finalizar misión</Button>
      </Box>
    </Box>
  )
}
