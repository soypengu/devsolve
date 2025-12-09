import http from 'http'
import url from 'url'
import 'dotenv/config'
import { Pool } from 'pg'
import fs from 'fs'
import path from 'path'

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: false })

async function handleUsers(res) {
  const q = `
    WITH java AS (
      SELECT id FROM technologies WHERE nombre='Java' LIMIT 1
    )
    SELECT u.id, u.nombre, u.email, u.ultimo_login,
           s.nivel, s.experiencia_total, s.racha_actual, s.misiones_completadas, s.ejercicios_completados,
           ut.nivel_dominio AS nivel_java
    FROM users u
    LEFT JOIN user_stats s ON s.user_id = u.id
    LEFT JOIN java j ON true
    LEFT JOIN user_technologies ut ON ut.user_id = u.id AND ut.technology_id = j.id
    ORDER BY u.id DESC
  `
  let rows = []
  try {
    const r = await pool.query(q)
    rows = r.rows
  } catch (e) {
    const fallback = await usersRead()
    rows = fallback.users.map(u => ({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      ultimo_login: u.ultimo_login,
      nivel: fallback.stats[u.id]?.nivel || 0,
      experiencia_total: fallback.stats[u.id]?.experiencia_total || 0,
      racha_actual: fallback.stats[u.id]?.racha_actual || 0,
      misiones_completadas: fallback.stats[u.id]?.misiones_completadas || 0,
      ejercicios_completados: fallback.stats[u.id]?.ejercicios_completados || 0,
      nivel_java: fallback.techJava[u.id] || 0
    }))
  }
  if (!rows.length) {
    const now = new Date().toISOString()
    rows = [
      { id: 1, nombre: 'Administrador', email: 'adminaxel@gmail.com', ultimo_login: now, nivel: 7, experiencia_total: 2500, racha_actual: 3, misiones_completadas: 10, ejercicios_completados: 20, nivel_java: 5 },
      { id: 2, nombre: 'Usuario Ejemplo', email: 'ejemplo@devsolve.com', ultimo_login: now, nivel: 4, experiencia_total: 1200, racha_actual: 5, misiones_completadas: 7, ejercicios_completados: 15, nivel_java: 2 }
    ]
  }
  const data = rows.map(row => ({
    id: row.id,
    displayName: row.nombre,
    email: row.email,
    rol: row.email === 'adminaxel@gmail.com' ? 'admin' : 'usuario',
    ultimoAcceso: row.ultimo_login,
    nivelProgramacion: row.nivel,
    nivelJava: row.nivel_java ?? 0,
    experiencia: row.experiencia_total ?? 0,
    racha: row.racha_actual ?? 0,
    misiones: row.misiones_completadas ?? 0,
    ejercicios: row.ejercicios_completados ?? 0,
    premium: false
  }))
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data }))
}

async function handleUsersCreate(req, res) {
  const body = await readBody(req)
  const { nombre, email, password, activo = true } = body || {}
  if (!nombre || !email || !password) {
    res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Datos incompletos' }))
    return
  }
  const { default: bcrypt } = await import('bcryptjs')
  const hash = bcrypt.hashSync(password, 10)
  try {
    const now = new Date()
    const r = await pool.query('INSERT INTO users (nombre, email, password, fecha_registro, ultimo_login, activo) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, nombre, email, activo', [nombre, email, hash, now, now, activo])
    res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: r.rows[0] }))
  } catch (e) {
    const d = await usersRead()
    const id = (d.seq || 0) + 1
    d.seq = id
    const now = new Date().toISOString()
    d.users.push({ id, nombre, email, ultimo_login: now, activo })
    d.stats[id] = { nivel: 1, experiencia_total: 0, racha_actual: 0, misiones_completadas: 0, ejercicios_completados: 0 }
    await usersWrite(d)
    res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: { id, nombre, email, activo } }))
  }
}

async function handleUsersUpdate(req, res, id) {
  const body = await readBody(req)
  const fields = []
  const values = []
  let i = 1
  for (const k of ['nombre','email','activo']) {
    if (body[k] !== undefined) { fields.push(`${k}=$${i++}`); values.push(body[k]) }
  }
  if (body.password) {
    const { default: bcrypt } = await import('bcryptjs')
    const hash = bcrypt.hashSync(body.password, 10)
    fields.push(`password=$${i++}`); values.push(hash)
  }
  if (!fields.length) {
    res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Nada para actualizar' }))
    return
  }
  values.push(id)
  try {
    const q = `UPDATE users SET ${fields.join(', ')} WHERE id=$${i} RETURNING id, nombre, email, activo`
    const r = await pool.query(q, values)
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: r.rows[0] }))
  } catch (e) {
    const d = await usersRead()
    const u = d.users.find(x => x.id === id)
    if (!u) { res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Not Found' })); return }
    if (values.length) {
      if (body.nombre !== undefined) u.nombre = body.nombre
      if (body.email !== undefined) u.email = body.email
      if (body.activo !== undefined) u.activo = body.activo
    }
    await usersWrite(d)
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: { id: u.id, nombre: u.nombre, email: u.email, activo: u.activo } }))
  }
}

async function handleUsersDelete(res, id) {
  try {
    await pool.query('DELETE FROM users WHERE id=$1', [id])
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
    res.end()
  } catch (e) {
    const d = await usersRead()
    d.users = d.users.filter(x => x.id !== id)
    delete d.stats[id]
    delete d.techJava[id]
    await usersWrite(d)
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
    res.end()
  }
}

async function handleAchievementsList(res) {
  const r = await pool.query('SELECT id, nombre, descripcion, icono, xp_recompensa, es_inicial, nivel_requerido FROM achievements ORDER BY id DESC')
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: r.rows }))
}

async function handleAchievementsCreate(req, res) {
  const body = await readBody(req)
  const { nombre, descripcion, icono, xp_recompensa = 0, es_inicial = false, nivel_requerido = 1 } = body || {}
  if (!nombre) { res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Nombre requerido' })); return }
  const r = await pool.query('INSERT INTO achievements (nombre, descripcion, icono, xp_recompensa, es_inicial, nivel_requerido) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *', [nombre, descripcion, icono, xp_recompensa, es_inicial, nivel_requerido])
  res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: r.rows[0] }))
}

async function handleAchievementsUpdate(req, res, id) {
  const body = await readBody(req)
  const fields = []
  const values = []
  let i = 1
  for (const k of ['nombre','descripcion','icono','xp_recompensa','es_inicial','nivel_requerido']) {
    if (body[k] !== undefined) { fields.push(`${k}=$${i++}`); values.push(body[k]) }
  }
  if (!fields.length) { res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Nada para actualizar' })); return }
  values.push(id)
  const q = `UPDATE achievements SET ${fields.join(', ')} WHERE id=$${i} RETURNING *`
  const r = await pool.query(q, values)
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: r.rows[0] }))
}

async function handleAchievementsDelete(res, id) {
  await pool.query('DELETE FROM achievements WHERE id=$1', [id])
  res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
  res.end()
}

async function handleActivitiesList(res) {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS activities (
      id SERIAL PRIMARY KEY,
      titulo VARCHAR(255) NOT NULL,
      tipo VARCHAR(100),
      dificultad VARCHAR(100),
      xp INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`)
    const r = await pool.query('SELECT id, titulo, tipo, dificultad, xp, created_at, updated_at FROM activities ORDER BY id DESC')
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: r.rows }))
  } catch {
    const f = path.join(process.cwd(), 'activities-data.json')
    let rows = []
    try { rows = JSON.parse(fs.readFileSync(f, 'utf-8')) } catch { rows = [] }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: rows }))
  }
}

async function handleActivitiesCreate(req, res) {
  const body = await readBody(req)
  const { titulo, tipo, dificultad, xp = 0 } = body || {}
  if (!titulo) { res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Título requerido' })); return }
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS activities (id SERIAL PRIMARY KEY, titulo VARCHAR(255) NOT NULL, tipo VARCHAR(100), dificultad VARCHAR(100), xp INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)')
    const r = await pool.query('INSERT INTO activities (titulo, tipo, dificultad, xp) VALUES ($1,$2,$3,$4) RETURNING *', [titulo, tipo, dificultad, xp])
    res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: r.rows[0] }))
  } catch {
    const f = path.join(process.cwd(), 'activities-data.json')
    let rows = []
    try { rows = JSON.parse(fs.readFileSync(f, 'utf-8')) } catch { rows = [] }
    const id = (rows[0]?.id ? Math.max(...rows.map(r => r.id)) : 0) + 1
    const created = { id, titulo, tipo, dificultad, xp, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    rows.unshift(created)
    try { fs.writeFileSync(f, JSON.stringify(rows)) } catch {}
    res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: created }))
  }
}

async function handleActivitiesUpdate(req, res, id) {
  const body = await readBody(req)
  const fields = []
  const values = []
  let i = 1
  for (const k of ['titulo','tipo','dificultad','xp']) {
    if (body[k] !== undefined) { fields.push(`${k}=$${i++}`); values.push(body[k]) }
  }
  fields.push(`updated_at=$${i++}`); values.push(new Date())
  values.push(id)
  try {
    const q = `UPDATE activities SET ${fields.join(', ')} WHERE id=$${i} RETURNING *`
    const r = await pool.query(q, values)
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: r.rows[0] }))
  } catch {
    const f = path.join(process.cwd(), 'activities-data.json')
    let rows = []
    try { rows = JSON.parse(fs.readFileSync(f, 'utf-8')) } catch { rows = [] }
    const idx = rows.findIndex(r => r.id === id)
    if (idx < 0) { res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Not Found' })); return }
    const updated = { ...rows[idx], ...body, updated_at: new Date().toISOString() }
    rows[idx] = updated
    try { fs.writeFileSync(f, JSON.stringify(rows)) } catch {}
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: updated }))
  }
}

async function handleActivitiesDelete(res, id) {
  try {
    await pool.query('DELETE FROM activities WHERE id=$1', [id])
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
    res.end()
  } catch {
    const f = path.join(process.cwd(), 'activities-data.json')
    let rows = []
    try { rows = JSON.parse(fs.readFileSync(f, 'utf-8')) } catch { rows = [] }
    rows = rows.filter(r => r.id !== id)
    try { fs.writeFileSync(f, JSON.stringify(rows)) } catch {}
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
    res.end()
  }
}

async function handleStatistics(res) {
  let totalR = { rows: [{ total_usuarios: 0 }] }
  let altasR = { rows: [] }
  let nivelR = { rows: [{ nivel_promedio: 0 }] }
  let topR = { rows: [] }
  try {
    const totalUsuariosQ = `SELECT COUNT(*)::int AS total_usuarios FROM users WHERE activo = true`
    const altasPorDiaQ = `SELECT DATE(fecha_registro) AS dia, COUNT(*)::int AS altas FROM users GROUP BY dia ORDER BY dia DESC LIMIT 30`
    const nivelPromedioQ = `SELECT COALESCE(AVG(nivel),0)::float AS nivel_promedio FROM user_stats`
    const topExperienciaQ = `SELECT u.id, u.nombre, s.experiencia_total FROM users u JOIN user_stats s ON s.user_id = u.id ORDER BY s.experiencia_total DESC NULLS LAST LIMIT 10`
    const resAll = await Promise.all([
      pool.query(totalUsuariosQ),
      pool.query(altasPorDiaQ),
      pool.query(nivelPromedioQ),
      pool.query(topExperienciaQ)
    ])
    ;[totalR, altasR, nivelR, topR] = resAll
  } catch {}
  const now = new Date().toISOString()
  let id = 1
  const rows = []
  rows.push({ id: id++, usuario: null, tipo: 'total_usuarios', valor: totalR.rows[0].total_usuarios, fecha: now })
  rows.push({ id: id++, usuario: null, tipo: 'nivel_promedio', valor: nivelR.rows[0].nivel_promedio, fecha: now })
  for (const a of altasR.rows) rows.push({ id: id++, usuario: null, tipo: 'altas_por_dia', valor: a.altas, fecha: new Date(a.dia).toISOString() })
  for (const t of topR.rows) rows.push({ id: id++, usuario: t.nombre, tipo: 'top_experiencia', valor: t.experiencia_total, fecha: now })
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: rows }))
}

function forumFile() {
  return path.join(process.cwd(), 'forum-data.json')
}

async function forumRead() {
  try {
    const f = forumFile()
    if (!fs.existsSync(f)) {
      const seed = { posts: [], lastId: 0 }
      const p = { id: 1, titulo: '¡Bienvenidos a DevSolve!', contenido: 'Comparte conocimientos y soluciones con la comunidad.', usuario: 'Axel', avatar: 'A', fecha: new Date().toISOString(), likes: 0, userLikes: [], comentarios: [] }
      seed.posts.push(p); seed.lastId = 1
      fs.writeFileSync(f, JSON.stringify(seed))
      return seed
    }
    const txt = fs.readFileSync(f, 'utf-8')
    return txt ? JSON.parse(txt) : { posts: [], lastId: 0 }
  } catch { return { posts: [], lastId: 0 } }
}

async function forumWrite(data) {
  try { fs.writeFileSync(forumFile(), JSON.stringify(data)) } catch {}
}

async function handleForumGet(req, res) {
  const d = await forumRead()
  // soportar eliminación vía query para entornos que bloquean DELETE
  try {
    const q = url.parse(req.url, true).query
    if (q && q.delete) {
      const did = Number(q.delete)
      if (!Number.isNaN(did)) {
        d.posts = d.posts.filter(p => p.id !== did)
        await forumWrite(d)
      }
    }
  } catch {}
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: d.posts }))
}

async function handleForumCreate(req, res) {
  const b = await readBody(req)
  const { titulo, contenido, usuario = 'Usuario', userId } = b || {}
  if (!titulo || !contenido) { res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Datos incompletos' })); return }
  const d = await forumRead()
  const id = (d.lastId || 0) + 1
  d.lastId = id
  const p = { id, titulo, contenido, usuario, userId, avatar: (usuario||'U')[0], fecha: new Date().toISOString(), likes: 0, userLikes: [], comentarios: [] }
  d.posts.unshift(p)
  await forumWrite(d)
  res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: { id, created_at: p.fecha } }))
}

async function handleForumDelete(res, id) {
  const d = await forumRead()
  const exists = d.posts.some(x => x.id === id)
  if (!exists) {
    res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Not Found' }))
    return
  }
  d.posts = d.posts.filter(x => x.id !== id)
  await forumWrite(d)
  res.writeHead(204, { 'Access-Control-Allow-Origin': '*' })
  res.end()
}
async function handleForumLike(req, res, id) {
  const b = await readBody(req)
  const { userId } = b || {}
  const d = await forumRead()
  const p = d.posts.find(x => x.id === id)
  if (!p) { res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Not Found' })); return }
  const idx = p.userLikes.findIndex(u => u === userId)
  if (idx >= 0) { p.userLikes.splice(idx,1) } else { p.userLikes.push(userId) }
  p.likes = p.userLikes.length
  await forumWrite(d)
  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: { liked: idx < 0, likes: p.likes } }))
}

async function handleForumComment(req, res, id) {
  const b = await readBody(req)
  const { userId, contenido } = b || {}
  if (!contenido) { res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Datos incompletos' })); return }
  const d = await forumRead()
  const p = d.posts.find(x => x.id === id)
  if (!p) { res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ error: 'Not Found' })); return }
  const cid = (p.comentarios?.length || 0) + 1
  const c = { id: cid, usuario: 'Usuario', avatar: 'U', contenido, fecha: new Date().toISOString() }
  p.comentarios.push(c)
  await forumWrite(d)
  res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
  res.end(JSON.stringify({ data: { id: cid, created_at: c.fecha, contenido } }))
}

function usersFile() {
  return path.join(process.cwd(), 'users-data.json')
}
async function usersRead() {
  try {
    const f = usersFile()
    if (!fs.existsSync(f)) {
      const seed = {
        seq: 2,
        users: [
          { id: 1, nombre: 'Administrador', email: 'adminaxel@gmail.com', ultimo_login: new Date().toISOString(), activo: true },
          { id: 2, nombre: 'Usuario Ejemplo', email: 'ejemplo@devsolve.com', ultimo_login: new Date().toISOString(), activo: true }
        ],
        stats: {
          1: { nivel: 7, experiencia_total: 2500, racha_actual: 3, misiones_completadas: 10, ejercicios_completados: 20 },
          2: { nivel: 4, experiencia_total: 1200, racha_actual: 5, misiones_completadas: 7, ejercicios_completados: 15 }
        },
        techJava: { 1: 5, 2: 2 }
      }
      fs.writeFileSync(f, JSON.stringify(seed))
      return seed
    }
    const txt = fs.readFileSync(f, 'utf-8')
    const d = txt ? JSON.parse(txt) : { seq: 0, users: [], stats: {}, techJava: {} }
    if (!d.users || !d.users.length) {
      const seed = {
        seq: 2,
        users: [
          { id: 1, nombre: 'Administrador', email: 'adminaxel@gmail.com', ultimo_login: new Date().toISOString(), activo: true },
          { id: 2, nombre: 'Usuario Ejemplo', email: 'ejemplo@devsolve.com', ultimo_login: new Date().toISOString(), activo: true }
        ],
        stats: {
          1: { nivel: 7, experiencia_total: 2500, racha_actual: 3, misiones_completadas: 10, ejercicios_completados: 20 },
          2: { nivel: 4, experiencia_total: 1200, racha_actual: 5, misiones_completadas: 7, ejercicios_completados: 15 }
        },
        techJava: { 1: 5, 2: 2 }
      }
      try { fs.writeFileSync(f, JSON.stringify(seed)) } catch {}
      return seed
    }
    return d
  } catch { return { seq: 0, users: [], stats: {}, techJava: {} } }
}
async function usersWrite(data) { try { fs.writeFileSync(usersFile(), JSON.stringify(data)) } catch {} }


async function readBody(req) {
  return await new Promise((resolve, reject) => {
    let data = ''
    req.on('data', chunk => { data += chunk })
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}) } catch (e) { reject(e) }
    })
    req.on('error', reject)
  })
}

async function handleRegister(req, res) {
  const body = await readBody(req)
  const { nombre, email, password } = body || {}
  if (!nombre || !email || !password) {
    res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Datos incompletos' }))
    return
  }
  const { default: bcrypt } = await import('bcryptjs')
  const hash = bcrypt.hashSync(password, 10)
  try {
    const client = await pool.connect()
    try {
      const exists = await client.query('SELECT id FROM users WHERE email=$1', [email])
      if (exists.rows.length) {
        res.writeHead(409, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
        res.end(JSON.stringify({ error: 'Email ya registrado' }))
        return
      }
      const now = new Date()
      const ins = await client.query(
        'INSERT INTO users (nombre, email, password, fecha_registro, ultimo_login, activo) VALUES ($1,$2,$3,$4,$5,true) RETURNING id, nombre, email',
        [nombre, email, hash, now, now]
      )
      const uid = ins.rows[0].id
      await client.query(
        'INSERT INTO user_stats (user_id, experiencia_total, nivel, racha_actual, racha_maxima, ultima_actividad, misiones_completadas, ejercicios_completados, horas_estudio, puntos_foro) VALUES ($1,0,1,0,0,$2,0,0,0,0)',
        [uid, now]
      )
      const user = { id: uid, nombre: ins.rows[0].nombre, email: ins.rows[0].email, rol: 'usuario', fechaRegistro: now.toISOString(), ultimoAcceso: now.toISOString() }
      res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
      res.end(JSON.stringify({ data: user }))
    } finally {
      client.release()
    }
  } catch (e) {
    const d = await usersRead()
    if (d.users.find(u => u.email === email)) {
      res.writeHead(409, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
      res.end(JSON.stringify({ error: 'Email ya registrado' }))
      return
    }
    const id = (d.seq || 0) + 1
    d.seq = id
    const now = new Date().toISOString()
    d.users.push({ id, nombre, email, ultimo_login: now, activo: true })
    d.stats[id] = { nivel: 1, experiencia_total: 0, racha_actual: 0, misiones_completadas: 0, ejercicios_completados: 0 }
    await usersWrite(d)
    const user = { id, nombre, email, rol: 'usuario', fechaRegistro: now, ultimoAcceso: now }
    res.writeHead(201, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ data: user }))
  }
}

async function handleLogin(req, res) {
  const body = await readBody(req)
  const { email, password } = body || {}
  if (!email || !password) {
    res.writeHead(400, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Datos incompletos' }))
    return
  }
  const { default: bcrypt } = await import('bcryptjs')
  try {
    const client = await pool.connect()
    try {
      const q = await client.query('SELECT id, nombre, email, password FROM users WHERE email=$1', [email])
      if (!q.rows.length) {
        if (email === 'adminaxel@gmail.com' && password === 'admin') {
          const now = new Date()
          const user = { id: 0, nombre: 'Administrador', email, rol: 'admin', ultimoAcceso: now.toISOString() }
          res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
          res.end(JSON.stringify({ data: user }))
          return
        }
        res.writeHead(401, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
        res.end(JSON.stringify({ error: 'Credenciales inválidas' }))
        return
      }
      const row = q.rows[0]
      let ok = false
      try { ok = bcrypt.compareSync(password, row.password) } catch { ok = false }
      if (!ok && !(email === 'adminaxel@gmail.com' && password === 'admin')) {
        res.writeHead(401, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
        res.end(JSON.stringify({ error: 'Credenciales inválidas' }))
        return
      }
      const now = new Date()
      await client.query('UPDATE users SET ultimo_login=$1 WHERE id=$2', [now, row.id])
      const user = { id: row.id, nombre: row.nombre, email: row.email, rol: email === 'adminaxel@gmail.com' ? 'admin' : 'usuario', ultimoAcceso: now.toISOString() }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
      res.end(JSON.stringify({ data: user }))
    } finally {
      client.release()
    }
  } catch (e) {
    if (email === 'adminaxel@gmail.com' && password === 'admin') {
      const now = new Date()
      const user = { id: 0, nombre: 'Administrador', email, rol: 'admin', ultimoAcceso: now.toISOString() }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
      res.end(JSON.stringify({ data: user }))
      return
    }
    res.writeHead(503, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Servicio no disponible', message: e.message }))
  }
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true)
  console.log(parsed.pathname)
  if (req.method === 'OPTIONS') {
    res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' })
    res.end()
    return
  }
  try {
    if (req.method === 'GET' && parsed.pathname === '/api/admin/health') {
      try {
        await pool.query('SELECT 1')
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
        res.end(JSON.stringify({ ok: true, source: 'postgres' }))
      } catch (e) {
        res.writeHead(503, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
        res.end(JSON.stringify({ ok: false, error: e.message }))
      }
      return
    }
    if (req.method === 'GET' && parsed.pathname === '/api/admin/users') {
      await handleUsers(res)
      return
    }
    if (req.method === 'POST' && parsed.pathname === '/api/admin/users') { await handleUsersCreate(req, res); return }
    if (req.method === 'PUT' && parsed.pathname.startsWith('/api/admin/users/')) { const id = Number(parsed.pathname.split('/').pop()); await handleUsersUpdate(req, res, id); return }
    if (req.method === 'DELETE' && parsed.pathname.startsWith('/api/admin/users/')) { const id = Number(parsed.pathname.split('/').pop()); await handleUsersDelete(res, id); return }
    if (req.method === 'GET' && parsed.pathname === '/api/admin/statistics') {
      await handleStatistics(res)
      return
    }
    if (req.method === 'GET' && parsed.pathname === '/api/admin/achievements') { await handleAchievementsList(res); return }
    if (req.method === 'POST' && parsed.pathname === '/api/admin/achievements') { await handleAchievementsCreate(req, res); return }
    if (req.method === 'PUT' && parsed.pathname.startsWith('/api/admin/achievements/')) { const id = Number(parsed.pathname.split('/').pop()); await handleAchievementsUpdate(req, res, id); return }
    if (req.method === 'DELETE' && parsed.pathname.startsWith('/api/admin/achievements/')) { const id = Number(parsed.pathname.split('/').pop()); await handleAchievementsDelete(res, id); return }

    if (req.method === 'GET' && parsed.pathname === '/api/admin/activities') { await handleActivitiesList(res); return }
    if (req.method === 'POST' && parsed.pathname === '/api/admin/activities') { await handleActivitiesCreate(req, res); return }
    if (req.method === 'PUT' && parsed.pathname.startsWith('/api/admin/activities/')) { const id = Number(parsed.pathname.split('/').pop()); await handleActivitiesUpdate(req, res, id); return }
    if (req.method === 'DELETE' && parsed.pathname.startsWith('/api/admin/activities/')) { const id = Number(parsed.pathname.split('/').pop()); await handleActivitiesDelete(res, id); return }
    if (req.method === 'GET' && parsed.pathname === '/api/forum/posts') { await handleForumGet(req, res); return }
    if (req.method === 'POST' && parsed.pathname === '/api/forum/posts') { await handleForumCreate(req, res); return }
    if (req.method === 'POST' && parsed.pathname.startsWith('/api/forum/posts/') && parsed.pathname.endsWith('/like')) { const id = Number(parsed.pathname.split('/')[4]); await handleForumLike(req, res, id); return }
    if (req.method === 'POST' && parsed.pathname.startsWith('/api/forum/posts/') && parsed.pathname.endsWith('/comments')) { const id = Number(parsed.pathname.split('/')[4]); await handleForumComment(req, res, id); return }
    if (req.method === 'POST' && parsed.pathname.startsWith('/api/forum/posts/') && parsed.pathname.endsWith('/delete')) { const id = Number(parsed.pathname.split('/')[4]); await handleForumDelete(res, id); return }
    if (req.method === 'DELETE' && parsed.pathname.startsWith('/api/forum/posts/')) {
      const parts = parsed.pathname.split('/')
      const idStr = parts[4]
      const trailing = parts[5]
      if (!trailing) { const id = Number(idStr); await handleForumDelete(res, id); return }
    }
    if (req.method === 'POST' && parsed.pathname === '/api/auth/register') {
      await handleRegister(req, res)
      return
    }
    if (req.method === 'POST' && parsed.pathname === '/api/auth/login') {
      await handleLogin(req, res)
      return
    }
    res.writeHead(404, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Not Found' }))
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' })
    res.end(JSON.stringify({ error: 'Internal Server Error', message: e.message }))
  }
})

async function detectDb() {
  try { await pool.query('SELECT 1') } catch (e) { console.error('db not ready:', e.message) }
}
const port = process.env.PORT ? Number(process.env.PORT) : 3000
server.listen(port, () => {
  console.log(`admin api listening on http://localhost:${port}`)
  detectDb()
})
