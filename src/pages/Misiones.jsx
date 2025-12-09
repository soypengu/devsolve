import { useEffect, useState } from 'react'
import { Box, Paper, Typography, Button, Divider, Card, CardContent, CardActions, Avatar, Chip } from '@mui/material'
import { ArrowForward, CheckCircle } from '@mui/icons-material'
import BlocksGame from '../components/Misiones/BlocksGame'
import ConnectWordsGame from '../components/Misiones/ConnectWordsGame'
import TerminalGame from '../components/Misiones/TerminalGame'
import QuizGame from '../components/Misiones/QuizGame'
import CategorizeGame from '../components/Misiones/CategorizeGame'

const temas = [
  { key: 'intro-poo', titulo: 'Introducción al POO', resumen: 'Qué es el paradigma orientado a objetos y su motivación.' },
  { key: 'generalidades-poo', titulo: 'Generalidades del POO', resumen: 'Pilares y conceptos básicos del paradigma.' },
  { key: 'poo', titulo: 'Programación Orientada a Objetos', resumen: 'Aplicación práctica de los pilares del POO en Java.' },
  { key: 'objetos', titulo: 'Objetos', resumen: 'Crear instancias y métodos que encapsulan lógica.' },
  { key: 'clases', titulo: 'Clases', resumen: 'Definir plantillas con atributos y métodos en Java.' },
  { key: 'interfaces', titulo: 'Interfaces', resumen: 'Define contratos para clases. Favorece desacoplar y polimorfismo.' },
  { key: 'herencia', titulo: 'Herencia', resumen: 'Crea jerarquías; reutiliza y especializa comportamiento.' },
  { key: 'polimorfismo', titulo: 'Polimorfismo', resumen: 'Mismo mensaje, diferentes respuestas según tipo.' }
]

function Intro({ tema }) {
  const texto = {
    'intro-poo': {
      titulo: 'Introducción al Paradigma Orientado a Objetos',
      contenido: 'El POO modela el mundo como objetos que interactúan. Cada objeto combina estado (datos) y comportamiento (métodos). En Java todo gira alrededor de clases y objetos: diseñamos clases que describen cómo serán los objetos y luego creamos instancias para usarlas. Objetivos del POO: modularidad, reutilización y mantenibilidad del código.'
    },
    'generalidades-poo': {
      titulo: 'Generalidades del POO',
      contenido: 'Pilares del POO en Java: Abstracción (enfocarse en lo esencial), Encapsulación (proteger datos y exponer métodos), Herencia (reutilizar y especializar comportamiento) y Polimorfismo (mismas operaciones, respuestas distintas). Conceptos clave: clase, objeto, interfaz y composición.'
    },
    poo: {
      titulo: 'Programación Orientada a Objetos',
      contenido: 'Aplicar los pilares para resolver problemas: definir jerarquías correctas con herencia, programar contra interfaces para desacoplar, usar composición para reutilizar y polimorfismo para extender sin romper. En Java esto se traduce en tipos, métodos y paquetes bien diseñados.'
    },
    interfaces: {
      titulo: 'Interfaces',
      contenido: 'Una interfaz en Java declara métodos sin implementación (firmas). Las clases la implementan con `implements` y escriben el cuerpo de esos métodos. Beneficios: programar "por contrato", desacoplar y habilitar polimorfismo. Declaración típica: `interface Enviable { void enviar(String msg); }` e implementación: `class Email implements Enviable { public void enviar(String msg){ ... } }`.'
    },
    herencia: {
      titulo: 'Herencia',
      contenido: 'La herencia permite que una clase hija extienda a una clase padre con `extends`, herede sus miembros y pueda sobrescribir métodos. Ejemplo: `class Perro extends Animal { void hablar(){ System.out.println("Guau"); } }`. Úsala sólo si la relación "es un" es verdadera; en otros casos, prefiere composición.'
    },
    polimorfismo: {
      titulo: 'Polimorfismo',
      contenido: 'El polimorfismo permite tratar objetos de distintas clases a través de un tipo común y que cada uno responda con su propia implementación. Ejemplo: `Figura f = new Circulo(2); System.out.println(f.area());` Aunque `f` es una `Figura`, el método ejecutado es el de `Circulo`.'
    },
    objetos: {
      titulo: 'Objetos',
      contenido: 'Un objeto es una instancia de una clase que combina estado y comportamiento. En Java defines una clase (atributos + métodos) y luego creas instancias: `Persona p = new Persona("Axel")`. La encapsulación protege los atributos y expone métodos para manipularlos.'
    }
  }
  const t = texto[tema]
  return (
    <Paper className="p-8 space-y-4" style={{ backgroundColor: 'var(--surface)', borderRadius: 16 }}>
      <Box style={{ background: 'linear-gradient(135deg, var(--surface-container) 0%, rgba(255,255,255,0.06) 100%)', borderRadius: 16 }} className="p-6">
        <Typography variant="h5" style={{ color: 'var(--text-on-surface)' }}>{t.titulo}</Typography>
        <Typography style={{ color: 'var(--text-secondary)', lineHeight: 1.9 }}>
          {t.contenido}
        </Typography>
      </Box>
      <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)', borderRadius: 12 }}>
          <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>En Java se usa para</Typography>
          <ul style={{ color: 'var(--text-secondary)', lineHeight: 1.9, marginTop: 8 }}>
            {tema === 'interfaces' && [
              'Definir contratos y desacoplar implementaciones',
              'Habilitar polimorfismo por tipo común',
              'Facilitar pruebas y sustituciones'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'herencia' && [
              'Reutilizar código del padre',
              'Especializar comportamiento con sobrescritura',
              'Modelar jerarquías “es un”'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'polimorfismo' && [
              'Tratar objetos por su tipo base',
              'Despacho dinámico de métodos',
              'Extender sin romper código existente'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'objetos' && [
              'Encapsular estado y comportamiento',
              'Comunicar objetos mediante métodos',
              'Diseñar API claras'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'intro-poo' && [
              'Modelar problemas como objetos',
              'Mejorar mantenibilidad y reutilización',
              'Organizar programas en módulos'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'generalidades-poo' && [
              'Aplicar pilares del POO',
              'Usar composición e interfaces',
              'Elegir jerarquías correctas'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'poo' && [
              'Diseñar tipos y relaciones',
              'Separar responsabilidades',
              'Extender funcionalidad con polimorfismo'
            ].map((li, i) => (<li key={i}>{li}</li>))}
            {tema === 'clases' && [
              'Definir atributos y métodos',
              'Construir objetos con constructores',
              'Exponer comportamiento público'
            ].map((li, i) => (<li key={i}>{li}</li>))}
          </ul>
        </Paper>
        <Paper className="p-4" style={{ backgroundColor: 'var(--surface-container)', borderRadius: 12 }}>
          <Typography variant="subtitle1" style={{ color: 'var(--text-on-surface)' }}>Lo que harás</Typography>
          <Typography style={{ color: 'var(--text-secondary)', lineHeight: 1.9 }}>
            Practicarás el concepto con un minijuego interactivo y, al verificar correctamente, verás un ejemplo de código Java generado.
          </Typography>
          <Box className="flex gap-2 mt-2">
            <Chip label="Práctico" />
            <Chip label="Interactivo" />
            <Chip label="Java" />
          </Box>
        </Paper>
      </Box>
    </Paper>
  )
}

 

function Juego({ tema, onComplete }) {
  if (tema === 'intro-poo') {
    const preguntas = [
      { id: 'p1', texto: '¿Qué combina un objeto en Java?', opciones: ['Sólo datos', 'Datos y comportamiento', 'Sólo métodos'], correcta: 'Datos y comportamiento' },
      { id: 'p2', texto: '¿Cuál es el objetivo principal del POO?', opciones: ['Más líneas de código', 'Reutilización y mantenibilidad', 'Evitar clases'], correcta: 'Reutilización y mantenibilidad' }
    ]
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Quiz</Typography>
        <Divider className="my-3" />
        <QuizGame preguntas={preguntas} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'generalidades-poo') {
    const items = {
      'Encapsulación': 'Pilar',
      'Herencia': 'Pilar',
      'Polimorfismo': 'Pilar',
      'Interface': 'Concepto',
      'Clase': 'Concepto',
      'Objeto': 'Concepto'
    }
    const categorias = ['Pilar', 'Concepto']
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Clasificar</Typography>
        <Divider className="my-3" />
        <CategorizeGame items={items} categorias={categorias} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'poo') {
    const pairs = {
      'Abstracción': 'Enfocarse en lo esencial',
      'Encapsulación': 'Proteger datos y exponer métodos',
      'Herencia': 'Reutilizar y especializar',
      'Polimorfismo': 'Responder distinto al mismo mensaje'
    }
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Conectar palabras</Typography>
        <Divider className="my-3" />
        <ConnectWordsGame pairs={pairs} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'interfaces') {
    const pairs = {
      'Contrato': 'Conjunto de métodos a implementar',
      'Implementación': 'Clase que define el comportamiento',
      'Desacoplar': 'Separar interface de implementación',
      'Polimorfismo': 'Tratar objetos por su interfaz'
    }
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Conectar palabras</Typography>
        <Divider className="my-3" />
        <ConnectWordsGame pairs={pairs} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'herencia') {
    const lines = [
      'class Animal { void hablar(){ System.out.println("Sonido"); } }',
      'class Perro extends Animal { void hablar(){ System.out.println("Guau"); } }',
      'public class Main { public static void main(String[] args){',
      '  new Perro().hablar();',
      '}'
    ]
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Mover bloques</Typography>
        <Divider className="my-3" />
        <BlocksGame lines={lines} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'polimorfismo') {
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Terminal</Typography>
        <Divider className="my-3" />
        <TerminalGame tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'objetos') {
    const lines = [
      'public class Persona {',
      '  private String nombre;',
      '  public Persona(String nombre) { this.nombre = nombre; }',
      '  public String saludar() { return "Hola, soy " + nombre; }',
      '}',
      'public class Main { public static void main(String[] args){',
      '  Persona p = new Persona("Axel");',
      '  System.out.println(p.saludar());',
      '}'
    ]
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Mover bloques</Typography>
        <Divider className="my-3" />
        <BlocksGame lines={lines} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  if (tema === 'clases') {
    const lines = [
      'class Coche {',
      '  private String marca;',
      '  public Coche(String marca){ this.marca = marca; }',
      '  public String info(){ return "Marca: " + marca; }',
      '}',
      'class Main { public static void main(String[] a){',
      '  System.out.println(new Coche("JavaCar").info());',
      '}',
    ]
    return (
      <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
        <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>Minijuego: Mover bloques</Typography>
        <Divider className="my-3" />
        <BlocksGame lines={lines} tema={tema} onComplete={onComplete} />
      </Paper>
    )
  }
  return null
}

export default function Misiones() {
  const [stage, setStage] = useState('list')
  const [temaActivo, setTemaActivo] = useState(null)
  const [completed, setCompleted] = useState([])
  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user'))
      if (!u?.id) return
      fetch(`/api/users/${u.id}/missions`).then(r => r.json()).then(j => {
        const done = (j.data || []).filter(x => x.completed).map(x => x.mission)
        setCompleted(done)
      }).catch(() => {})
    } catch {}
  }, [])

  const volverLista = () => { setStage('list'); setTemaActivo(null) }

  return (
    <Box className="space-y-6">
      {stage === 'list' && (
        <Paper className="p-8" style={{ backgroundColor: 'var(--surface)' }}>
          <Typography variant="h4" style={{ color: 'var(--text-on-surface)' }}>Misiones de Java</Typography>
          <Typography style={{ color: 'var(--text-secondary)' }}>Elige una misión para aprender y practicar con un minijuego que imprime código Java.</Typography>
          <Divider className="my-4" />
          <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {temas.map(t => (
              <Card key={t.key} style={{ backgroundColor: 'var(--surface-container)', borderLeft: '6px solid var(--primary)', borderRadius: 12 }}>
                <CardContent>
                  <Box className="flex items-start gap-3">
                    <Avatar style={{ backgroundColor: 'var(--primary)' }}>{t.titulo[0]}</Avatar>
                    <Box className="space-y-1">
                      <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>{t.titulo}</Typography>
                      <Typography style={{ color: 'var(--text-secondary)' }}>{t.resumen}</Typography>
                      <Box className="flex gap-2 mt-2">
                        <Chip label="Principiante" size="small" />
                        <Chip label="Java" size="small" />
                        {completed.includes(t.key) && <Chip label="Completada" color="success" size="small" />}
                      </Box>
                    </Box>
                  </Box>
                </CardContent>
                <CardActions>
                  {completed.includes(t.key) ? (
                    <Button variant="outlined" onClick={() => { setTemaActivo(t.key); setStage('intro') }}>Volver a intentarlo</Button>
                  ) : (
                    <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={() => { setTemaActivo(t.key); setStage('intro') }}>Comenzar</Button>
                  )}
                </CardActions>
              </Card>
            ))}
          </Box>
        </Paper>
      )}

      {stage === 'intro' && temaActivo && (
        <>
          <Intro tema={temaActivo} />
          <Box className="flex justify-end">
            <Button endIcon={<ArrowForward />} variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={() => setStage('game')}>Mostrar minijuego</Button>
          </Box>
        </>
      )}

      {stage === 'game' && temaActivo && (
        <>
          <Juego tema={temaActivo} onComplete={async () => {
            try {
              const u = JSON.parse(localStorage.getItem('user'))
              if (u?.id) {
                const r = await fetch('/api/progress/mission-complete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: u.id, missionKey: temaActivo, exp: 20 }) })
                const j = await r.json()
                if (r.ok && j?.data?.ok) {
                  setCompleted(prev => Array.from(new Set([...prev, temaActivo])))
                  // refrescar desde BD para persistencia
                  try {
                    const rm = await fetch(`/api/users/${u.id}/missions`)
                    const jm = await rm.json()
                    const done = (jm.data || []).filter(x => x.completed).map(x => x.mission)
                    setCompleted(done)
                  } catch {}
                }
              }
            } catch {}
            setStage('done')
          }} />
          <Box className="flex justify-end mt-2">
            <Button variant="outlined" onClick={() => setStage('intro')}>Volver</Button>
          </Box>
        </>
      )}

      {stage === 'done' && temaActivo && (
        <Paper className="p-6" style={{ backgroundColor: 'var(--surface)' }}>
          <Box className="flex items-center gap-2">
            <CheckCircle color="success" />
            <Typography variant="h6" style={{ color: 'var(--text-on-surface)' }}>¡Bien hecho! Completaste la misión.</Typography>
          </Box>
          <Divider className="my-3" />
          <Button variant="contained" style={{ backgroundColor: 'var(--primary)' }} onClick={volverLista}>Volver a misiones</Button>
        </Paper>
      )}
    </Box>
  )
}
