const BASE = '/api'

async function get(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error('Error de API')
  const j = await r.json()
  return j.data
}

export const adminApi = {
  async getUsers() {
    const rows = await get(`${BASE}/admin/users`)
    return rows
  },
  async createUser(data) {
    const r = await fetch(`${BASE}/admin/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al crear usuario'); return j.data
  },
  async updateUser(id, data) {
    const r = await fetch(`${BASE}/admin/users/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar usuario'); return j.data
  },
  async deleteUser(id) {
    const r = await fetch(`${BASE}/admin/users/${id}`, { method: 'DELETE' })
    if (!r.ok && r.status !== 204) { const j = await r.json(); throw new Error(j.error || 'Error al eliminar usuario') }
    return true
  },
  async getStatistics() {
    const rows = await get(`${BASE}/admin/statistics`)
    return rows
  },
  async updateStats(userId, data) {
    const r = await fetch(`${BASE}/admin/stats/${userId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar estadísticas'); return j.data
  },
  async updateMissionFlag(userId, missionKey, completed) {
    const r = await fetch(`${BASE}/admin/estadisticas/${userId}/${missionKey}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ completed }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar estado de misión'); return j.data
  },
  async getActivities() {
    return await get(`${BASE}/admin/activities`)
  },
  async getForumPosts() {
    const r = await fetch(`${BASE}/forum/posts?t=${Date.now()}`)
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error foro'); return j.data
  },
  async createActivity(data) {
    const r = await fetch(`${BASE}/admin/activities`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al crear actividad'); return j.data
  },
  async updateActivity(id, data) {
    const r = await fetch(`${BASE}/admin/activities/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar actividad'); return j.data
  },
  async deleteActivity(id) {
    const r = await fetch(`${BASE}/admin/activities/${id}`, { method: 'DELETE' })
    if (!r.ok && r.status !== 204) { const j = await r.json(); throw new Error(j.error || 'Error al eliminar actividad') }
    return true
  },
  async getAchievements() {
    return await get(`${BASE}/admin/achievements`)
  },
  async createAchievement(data) {
    const r = await fetch(`${BASE}/admin/achievements`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al crear logro'); return j.data
  },
  async updateAchievement(id, data) {
    const r = await fetch(`${BASE}/admin/achievements/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar logro'); return j.data
  },
  async deleteAchievement(id) {
    const r = await fetch(`${BASE}/admin/achievements/${id}`, { method: 'DELETE' })
    if (!r.ok && r.status !== 204) { const j = await r.json(); throw new Error(j.error || 'Error al eliminar logro') }
    return true
  }
}
// sin fallback local; todo via PostgreSQL
