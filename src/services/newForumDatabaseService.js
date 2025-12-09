// Configuración de la base de datos del foro
const FORUM_DB_NAME = 'devsolve_forum_db_v2';
const FORUM_DB_VERSION = 1;

// Definición de almacenes (tablas)
const FORUM_STORES = {
  posts: 'posts',
  comments: 'comments',
  likes: 'likes'
};

// Estructura de los almacenes optimizada
const FORUM_STORE_SCHEMAS = {
  posts: {
    keyPath: 'id',
    autoIncrement: true,
    indexes: {
      'userId_idx': { keyPath: 'userId', unique: false },
      'date_idx': { keyPath: 'date', unique: false },
      'category_idx': { keyPath: 'category', unique: false },
      'pinned_idx': { keyPath: 'pinned', unique: false }
    }
  },
  comments: {
    keyPath: 'id',
    autoIncrement: true,
    indexes: {
      'postId_idx': { keyPath: 'postId', unique: false },
      'userId_idx': { keyPath: 'userId', unique: false },
      'date_idx': { keyPath: 'date', unique: false }
    }
  },
  likes: {
    keyPath: ['postId', 'userId'],
    indexes: {
      'postId_idx': { keyPath: 'postId', unique: false },
      'userId_idx': { keyPath: 'userId', unique: false },
      'date_idx': { keyPath: 'date', unique: false }
    }
  }
};

class NewForumDatabaseService {
  constructor() {
    this.db = null;
    this.dbInitialized = false;
    this.initializationPromise = null;
    this.initializationError = null;
    this.initializationAttempts = 0;
    this.maxInitializationAttempts = 3;
    this.initializationPromise = this.initDatabaseWithRetry();
  }

  async initDatabaseWithRetry() {
    while (this.initializationAttempts < this.maxInitializationAttempts) {
      try {
        await this.initDatabase();
        this.dbInitialized = true;
        return this.db;
      } catch (error) {
        this.initializationAttempts++;
        console.error(`Intento ${this.initializationAttempts} de inicialización de la base de datos falló:`, error);
        if (this.initializationAttempts >= this.maxInitializationAttempts) {
          this.initializationError = error;
          throw new Error('No se pudo inicializar la base de datos después de múltiples intentos');
        }
        // Esperar antes de reintentar
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  async initDatabase() {
    if (this.db) {
      return this.db;
    }
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(FORUM_DB_NAME, FORUM_DB_VERSION);

      request.onerror = () => {
        reject('Error al abrir la base de datos del foro');
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Crear almacenes de datos con índices optimizados
        if (!db.objectStoreNames.contains(FORUM_STORES.posts)) {
          const postsStore = db.createObjectStore(FORUM_STORES.posts, FORUM_STORE_SCHEMAS.posts);
          Object.entries(FORUM_STORE_SCHEMAS.posts.indexes).forEach(([name, index]) => {
            postsStore.createIndex(name, index.keyPath, { unique: index.unique });
          });
        }

        if (!db.objectStoreNames.contains(FORUM_STORES.comments)) {
          const commentsStore = db.createObjectStore(FORUM_STORES.comments, FORUM_STORE_SCHEMAS.comments);
          Object.entries(FORUM_STORE_SCHEMAS.comments.indexes).forEach(([name, index]) => {
            commentsStore.createIndex(name, index.keyPath, { unique: index.unique });
          });
        }

        if (!db.objectStoreNames.contains(FORUM_STORES.likes)) {
          const likesStore = db.createObjectStore(FORUM_STORES.likes, FORUM_STORE_SCHEMAS.likes);
          Object.entries(FORUM_STORE_SCHEMAS.likes.indexes).forEach(([name, index]) => {
            likesStore.createIndex(name, index.keyPath, { unique: index.unique });
          });
        }
      };
    });
  }

  async ensureInitialized() {
    try {
      if (this.initializationError) {
        throw new Error(`Error en la base de datos del foro: ${this.initializationError.message}`);
      }
      if (!this.dbInitialized) {
        await this.initializationPromise;
        this.dbInitialized = true;
      }
      return true;
    } catch (error) {
      console.error('Error al asegurar la inicialización de la base de datos del foro:', error);
      throw error;
    }
  }

  // Métodos genéricos CRUD optimizados
  async add(storeName, data) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get(storeName, key) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async update(storeName, data) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, key) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Métodos específicos para publicaciones
  async createPost(postData) {
    const post = {
      ...postData,
      date: new Date().toISOString(),
      isDeleted: false,
      likesCount: 0,
      commentsCount: 0
    };
    return this.add(FORUM_STORES.posts, post);
  }

  async getPost(postId) {
    return this.get(FORUM_STORES.posts, postId);
  }

  async updatePost(postData) {
    return this.update(FORUM_STORES.posts, postData);
  }

  async deletePost(postId, userId) {
    const post = await this.getPost(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    post.isDeleted = true;
    post.deletedAt = new Date().toISOString();
    post.deletedBy = userId;
    
    return this.update(FORUM_STORES.posts, post);
  }

  async getPosts(options = {}) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(FORUM_STORES.posts, 'readonly');
      const store = transaction.objectStore(FORUM_STORES.posts);
      const request = store.index('date_idx').getAll();

      request.onsuccess = async () => {
        let posts = request.result.filter(post => !post.isDeleted);

        // Aplicar filtros
        if (options.filters) {
          posts = posts.filter(post => {
            return Object.entries(options.filters).every(([key, value]) => 
              post[key] === value
            );
          });
        }

        // Ordenar por fecha descendente
        posts.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Aplicar paginación
        const page = options.page || 1;
        const limit = options.limit || 10;
        const start = (page - 1) * limit;
        const end = start + limit;

        // Obtener likes y comentarios para cada post de manera eficiente
        const postsWithDetails = await Promise.all(
          posts.slice(start, end).map(async (post) => {
            const [likes, comments] = await Promise.all([
              this.getPostLikes(post.id),
              this.getPostComments(post.id)
            ]);
            return {
              ...post,
              likes,
              comments
            };
          })
        );

        resolve({
          posts: postsWithDetails,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(posts.length / limit),
            totalItems: posts.length,
            hasNextPage: end < posts.length,
            hasPrevPage: page > 1
          }
        });
      };

      request.onerror = () => reject(request.error);
    });
  }

  // Métodos específicos para comentarios
  async addComment(commentData) {
    const comment = {
      ...commentData,
      date: new Date().toISOString(),
      isDeleted: false
    };

    // Incrementar el contador de comentarios en la publicación
    const post = await this.getPost(commentData.postId);
    post.commentsCount++;
    await this.updatePost(post);

    return this.add(FORUM_STORES.comments, comment);
  }

  async getPostComments(postId) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(FORUM_STORES.comments, 'readonly');
      const store = transaction.objectStore(FORUM_STORES.comments);
      const request = store.index('postId_idx').getAll(postId);

      request.onsuccess = () => {
        const comments = request.result
          .filter(comment => !comment.isDeleted)
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        resolve(comments);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteComment(commentId, userId) {
    const comment = await this.get(FORUM_STORES.comments, commentId);
    if (!comment) {
      throw new Error('Comentario no encontrado');
    }

    comment.isDeleted = true;
    comment.deletedAt = new Date().toISOString();
    comment.deletedBy = userId;

    // Decrementar el contador de comentarios en la publicación
    const post = await this.getPost(comment.postId);
    post.commentsCount--;
    await this.updatePost(post);
    
    return this.update(FORUM_STORES.comments, comment);
  }

  // Métodos específicos para likes optimizados
  async toggleLike(postId, userId) {
    await this.ensureInitialized();
    const key = [postId, userId];
    const existingLike = await this.get(FORUM_STORES.likes, key);

    if (existingLike) {
      await this.delete(FORUM_STORES.likes, key);
      const post = await this.getPost(postId);
      post.likesCount--;
      await this.updatePost(post);
      return false; // Like removido
    } else {
      await this.add(FORUM_STORES.likes, { 
        postId, 
        userId, 
        date: new Date().toISOString() 
      });
      const post = await this.getPost(postId);
      post.likesCount++;
      await this.updatePost(post);
      return true; // Like agregado
    }
  }

  async getPostLikes(postId) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(FORUM_STORES.likes, 'readonly');
      const store = transaction.objectStore(FORUM_STORES.likes);
      const request = store.index('postId_idx').getAll(postId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async hasUserLiked(postId, userId) {
    await this.ensureInitialized();
    const key = [postId, userId];
    const like = await this.get(FORUM_STORES.likes, key);
    return !!like;
  }
}

// Exportar una instancia única del servicio
export const newForumDatabaseService = new NewForumDatabaseService();