import { useState } from 'react'
import { Paper, Box, Button, Typography, TextField, Chip } from '@mui/material'

function Line({ id, text, onDragStart, onDragOver, onDrop }) {
  return (
    <Paper className="p-3 mb-3" style={{ backgroundColor: 'var(--surface-container)' }} draggable onDragStart={(e) => onDragStart(e, id)} onDragOver={(e) => onDragOver(e, id)} onDrop={(e) => onDrop(e, id)}>
      <Box className="flex items-center gap-3">
        <Box className="w-6 h-6 rounded-md" style={{ backgroundColor: 'var(--primary)' }}></Box>
        <Typography style={{ color: 'var(--text-on-surface)' }}>{text}</Typography>
      </Box>
    </Paper>
  )
}

export default function BlocksGame({ lines, onComplete, tema }) {
  const [items, setItems] = useState(() => {
    const scrambled = [...lines]
    for (let i = scrambled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]]
    }
    return scrambled.map((t, i) => ({ id: String(i + 1), text: t }))
  })
  const [code, setCode] = useState('')
  const [ok, setOk] = useState(false)

  const [dragId, setDragId] = useState(null)
  const onDragStart = (e, id) => { setDragId(id) }
  const onDragOver = (e, id) => { e.preventDefault() }
  const onDrop = (e, overId) => {
    e.preventDefault()
    if (!dragId || dragId === overId) return
    const oldIndex = items.findIndex(i => i.id === dragId)
    const newIndex = items.findIndex(i => i.id === overId)
    const newItems = [...items]
    const [moved] = newItems.splice(oldIndex, 1)
    newItems.splice(newIndex, 0, moved)
    setItems(newItems)
    setDragId(null)
  }

  const construir = async () => {
    const final = items.map(i => i.text)
    const target = lines
    const success = final.join('\n') === target.join('\n')
    setOk(success)
    if (success) {
      if (tema) {
        try {
          const r = await fetch(`/api/misiones/java/${tema}`)
          const j = await r.json()
          setCode(j.data.code)
        } catch {
          setCode(final.join('\n'))
        }
      } else {
        setCode(final.join('\n'))
      }
    }
    if (success && typeof onComplete === 'function') onComplete()
  }

  return (
    <Box className="space-y-3">
      <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>Ordena los bloques para formar código Java válido</Typography>
      <Box className="mt-2">
        {items.map(i => (
          <Line key={i.id} id={i.id} text={i.text} onDragStart={onDragStart} onDragOver={onDragOver} onDrop={onDrop} />
        ))}
      </Box>
      <Box className="flex gap-2 items-center">
        <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={construir}>Verificar orden</Button>
        {ok && <Chip label="Correcto" color="success" />}
      </Box>
      {code && <TextField fullWidth multiline minRows={8} value={code} placeholder="Código Java" />}
    </Box>
  )
}
