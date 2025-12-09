import { forumApi } from './forumApi';

class ForumService {
  constructor() {
    this.api = forumApi;
  }

  // Métodos para publicaciones
  async createPost({ userId, title, content, category }) {
    if (!userId || !title || !content) {
      throw new Error('Faltan datos requeridos para crear la publicación');
    }
    const r = await this.api.createPost({ userId, title, content, category });
    return r;
  }

  async getPost(postId) {
    const posts = await this.api.getPosts();
    const p = posts.find(x => x.id === postId);
    if (!p) throw new Error('Publicación no encontrada');
    return p;
  }

  async updatePost(postId, userId, updateData) {
    throw new Error('Actualización de publicaciones no soportada vía API');
  }

  async deletePost(postId, userId, isAdmin = false) {
    if (!postId) {
      throw new Error('ID de publicación requerido');
    }
    await this.api.deletePost(postId);
    return true;
  }

  async getPosts(options = {}) {
    const posts = await this.api.getPosts();
    return posts;
  }

  async getPublicaciones() {
    try {
      const posts = await this.api.getPosts();
      return posts.map(p => ({
        id: p.id,
        titulo: p.titulo,
        contenido: p.contenido,
        usuario: p.usuario,
        avatar: p.avatar,
        fecha: p.fecha,
        likes: p.likes || 0,
        comentarios: p.comentarios || [],
        // Alias para compatibilidad con componentes que usan inglés
        title: p.titulo,
        content: p.contenido,
        author: p.usuario,
        date: p.fecha,
      }));
    } catch (error) {
      console.error('Error al obtener publicaciones:', error);
      throw new Error('No se pudieron cargar las publicaciones');
    }
  }

  // Métodos para comentarios
  async addComment({ postId, userId, content }) {
    if (!postId || !userId || !content) {
      throw new Error('Faltan datos requeridos para crear el comentario');
    }
    const r = await this.api.addComment(postId, { userId, contenido: content });
    return r;
  }

  async deleteComment(commentId, userId, isAdmin = false) {
    throw new Error('Eliminación de comentarios no soportada vía API');
  }

  async getPostComments(postId) {
    const p = await this.getPost(postId);
    return p.comentarios || [];
  }

  // Métodos para likes
  async toggleLike(postId, userId) {
    await this.getPost(postId);
    const r = await this.api.toggleLike(postId, userId);
    return r;
  }

  async getPostLikes(postId) {
    const p = await this.getPost(postId);
    return p.likes || 0;
  }

  async hasUserLiked(postId, userId) {
    // No hay endpoint directo; inferir desde el post
    const p = await this.getPost(postId);
    return (p.userLikes || []).includes(userId);
  }

  // Métodos de utilidad
  async getPostWithDetails(postId, userId) {
    const [post, comments, hasLiked] = await Promise.all([
      this.getPost(postId),
      this.getPostComments(postId),
      this.hasUserLiked(postId, userId)
    ]);

    return {
      ...post,
      comments,
      hasLiked
    };
  }

  async getUserPosts(userId, options = {}) {
    const posts = await this.api.getPosts();
    return posts.filter(p => p.userId === userId);
  }
}

// Exportar una instancia única del servicio
export const forumService = new ForumService();
