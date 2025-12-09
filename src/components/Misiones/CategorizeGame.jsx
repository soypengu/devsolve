import { useState } from 'react'
import { Box, Paper, Typography, Button, TextField, Chip } from '@mui/material'

export default function CategorizeGame({ items, categorias, tema, onComplete }) {
  const [asignaciones, setAsignaciones] = useState({})
  const [code, setCode] = useState('')

  const setCat = (item, cat) => setAsignaciones(prev => ({ ...prev, [item]: cat }))
  const completo = Object.keys(items).every(it => asignaciones[it] === items[it])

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
      <Typography style={{ color: 'var(--text-secondary)' }}>Selecciona la categoría correcta para cada término.</Typography>
      <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.keys(items).map(k => (
          <Paper key={k} className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
            <Typography style={{ color: 'var(--text-on-surface)' }}>{k}</Typography>
            <Box className="flex flex-wrap gap-2 mt-2">
              {categorias.map(c => (
                <Chip key={c} label={c} onClick={() => setCat(k, c)} color={asignaciones[k] === c ? 'primary' : 'default'} />
              ))}
            </Box>
          </Paper>
        ))}
      </Box>
      <Box className="flex gap-2">
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={imprimir} disabled={!completo}>Imprimir Java</Button>
      </Box>
      <TextField fullWidth multiline minRows={8} value={code} placeholder="Código Java" />
    </Box>
  )
}

