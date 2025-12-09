import { newForumDatabaseService } from './newForumDatabaseService';

class NewForumService {
  constructor() {
    this.db = newForumDatabaseService;
  }

  // Métodos para publicaciones
  async createPost({ userId, title, content, category }) {
    if (!userId || !title || !content) {
      throw new Error('Faltan datos requeridos para crear la publicación');
    }

    const postData = {
      userId,
      title,
      content,
      category: category || 'general',
      pinned: false
    };

    return this.db.createPost(postData);
  }

  async getPost(postId) {
    const post = await this.db.getPost(postId);
    if (!post || post.isDeleted) {
      throw new Error('Publicación no encontrada');
    }
    return post;
  }

  async updatePost(postId, userId, updateData) {
    const post = await this.getPost(postId);
    
    if (post.userId !== userId) {
      throw new Error('No tienes permiso para editar esta publicación');
    }

    const updatedPost = {
      ...post,
      ...updateData,
      lastEditedAt: new Date().toISOString()
    };

    return this.db.updatePost(updatedPost);
  }

  async deletePost(postId, userId, isAdmin = false) {
    const post = await this.getPost(postId);
    
    if (!isAdmin && post.userId !== userId) {
      throw new Error('No tienes permiso para eliminar esta publicación');
    }

    return this.db.deletePost(postId, userId);
  }

  async getPosts(options = {}) {
    return this.db.getPosts(options);
  }

  // Métodos para comentarios
  async addComment({ postId, userId, content }) {
    if (!postId || !userId || !content) {
      throw new Error('Faltan datos requeridos para crear el comentario');
    }

    const post = await this.getPost(postId);
    if (!post) {
      throw new Error('La publicación no existe');
    }

    const commentData = {
      postId,
      userId,
      content
    };

    return this.db.addComment(commentData);
  }

  async deleteComment(commentId, userId, isAdmin = false) {
    const comment = await this.db.get('comments', commentId);
    if (!comment) {
      throw new Error('Comentario no encontrado');
    }

    if (!isAdmin && comment.userId !== userId) {
      throw new Error('No tienes permiso para eliminar este comentario');
    }

    return this.db.deleteComment(commentId, userId);
  }

  async getPostComments(postId) {
    return this.db.getPostComments(postId);
  }

  // Métodos para likes
  async toggleLike(postId, userId) {
    await this.getPost(postId); // Verificar que la publicación existe
    return this.db.toggleLike(postId, userId);
  }

  async getPostLikes(postId) {
    return this.db.getPostLikes(postId);
  }

  async hasUserLiked(postId, userId) {
    return this.db.hasUserLiked(postId, userId);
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
    return this.getPosts({
      ...options,
      filters: { ...options.filters, userId }
    });
  }
}

// Exportar una instancia única del servicio
export const newForumService = new NewForumService();