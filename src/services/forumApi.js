export const forumApi = {
  async getPosts() {
    const r = await fetch('/api/forum/posts')
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error foro')
    return j.data
  },
  async createPost({ userId, title, content, category }) {
    const r = await fetch('/api/forum/posts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, titulo: title, contenido: content, category }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al crear publicación')
    return j.data
  },
  async toggleLike(postId, userId) {
    const r = await fetch(`/api/forum/posts/${postId}/like`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al actualizar like')
    return j.data
  },
  async addComment(postId, { userId, contenido }) {
    const r = await fetch(`/api/forum/posts/${postId}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, contenido }) })
    const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Error al comentar')
    return j.data
  },
  async deletePost(postId) {
    const r = await fetch(`/api/forum/posts/${postId}`, { method: 'DELETE' })
    if (r.ok || r.status === 204) return true
    if (r.status === 405) {
      const rp = await fetch(`/api/forum/posts/${postId}/delete`, { method: 'POST' })
      if (!rp.ok) {
        // Fallback final vía GET con query
        const rg = await fetch(`/api/forum/posts?delete=${postId}`)
        if (!rg.ok) {
          const j = await rp.json().catch(() => ({}))
          throw new Error(j.error || 'Error al eliminar publicación')
        }
        return true
      }
      return true
    }
    const j = await r.json().catch(() => ({}))
    throw new Error(j.error || 'Error al eliminar publicación')
  }
}
