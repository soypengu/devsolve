import { useState } from 'react'
import { Paper, Box, Typography, FormControl, InputLabel, Select, MenuItem, Button, Dialog, DialogTitle, DialogContent, IconButton } from '@mui/material'
import { PlayArrow, Close } from '@mui/icons-material'
import ConstructorMisterioso from './ConstructorMisterioso'
import ClasesObjetos from './ClasesObjetos'
import CalculadoraBloques from './CalculadoraBloques'

const missions = [
  { id: 'constructor', label: 'Constructor Misterioso', component: ConstructorMisterioso },
  { id: 'clases', label: 'Clases y Objetos', component: ClasesObjetos },
  { id: 'calculadora', label: 'Calculadora con Bloques', component: CalculadoraBloques }
]

const AdminMissionTester = () => {
  const [selected, setSelected] = useState('constructor')
  const [open, setOpen] = useState(false)

  const SelectedComponent = missions.find(m => m.id === selected)?.component || ConstructorMisterioso

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ color: 'var(--text-on-surface)' }}>Probar Misiones (modo prueba)</Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel>Selecciona la misión</InputLabel>
          <Select value={selected} label="Selecciona la misión" onChange={(e) => setSelected(e.target.value)}>
            {missions.map(m => (
              <MenuItem key={m.id} value={m.id}>{m.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button variant="contained" startIcon={<PlayArrow />} onClick={() => setOpen(true)} sx={{ bgcolor: 'var(--primary)' }}>
          Probar
        </Button>
      </Box>
      <Dialog open={open} onClose={() => setOpen(false)} fullScreen>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography>Modo Prueba: {missions.find(m => m.id === selected)?.label}</Typography>
          <IconButton onClick={() => setOpen(false)}><Close /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <SelectedComponent testMode={true} />
        </DialogContent>
      </Dialog>
    </Paper>
  )
}

export default AdminMissionTester