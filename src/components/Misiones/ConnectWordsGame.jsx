import { useState } from 'react'
import { Box, Paper, Typography, Button, Chip, TextField } from '@mui/material'

function shuffle(arr){ const a=[...arr]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] } return a }

export default function ConnectWordsGame({ pairs, tema, onComplete }) {
  const [leftSel, setLeftSel] = useState(null)
  const [matched, setMatched] = useState([])
  const [code, setCode] = useState('')

  const lefts = shuffle(Object.keys(pairs))
  const rights = shuffle(Object.values(pairs))

  const onLeft = (l) => setLeftSel(l)
  const onRight = (r) => {
    if (!leftSel) return
    const correct = pairs[leftSel] === r
    if (correct && !matched.find(m => m.left === leftSel)) {
      setMatched([...matched, { left: leftSel, right: r }])
      setLeftSel(null)
    }
  }

  const listo = matched.length === lefts.length

  const imprimir = async () => {
    try {
      const r = await fetch(`/api/misiones/java/${tema}`)
      const j = await r.json()
      setCode(j.data.code)
      if (listo && typeof onComplete === 'function') onComplete()
    } catch {}
  }

  return (
    <Box className="space-y-3">
      <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>Conecta cada concepto con su definición (principiante)</Typography>
      <Typography style={{ color: 'var(--text-secondary)' }}>Pulsa primero un concepto de la izquierda y luego su definición correcta de la derecha. Cuando completes todos, podrás imprimir el código Java de ejemplo.</Typography>
      <Box className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          {lefts.map(l => (
            <Chip key={l} label={l} onClick={() => onLeft(l)} color={leftSel === l ? 'primary' : (matched.find(m => m.left === l) ? 'success' : 'default')} className="m-2" />
          ))}
        </Paper>
        <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)' }}>
          {rights.map(r => (
            <Chip key={r} label={r} onClick={() => onRight(r)} color={matched.find(m => m.right === r) ? 'success' : 'default'} className="m-2" />
          ))}
        </Paper>
      </Box>
      <Box className="flex gap-2 items-center">
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={imprimir} disabled={!listo}>Verificar y mostrar código</Button>
        {listo ? <Chip label="Listo" color="success" /> : <Chip label="Pendiente" />}
      </Box>
      {code && <TextField fullWidth multiline minRows={8} value={code} placeholder="Código Java" />}
    </Box>
  )
}
