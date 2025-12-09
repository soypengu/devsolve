// Configuración de la base de datos
const DB_NAME = 'devsolve_db';
const DB_VERSION = 1;

// Definición de almacenes (tablas)
const STORES = {
  users: 'users',
  progress: 'progress',
  achievements: 'achievements',
  activities: 'activities',
  forum: 'forum',
  statistics: 'statistics'
};

// Estructura de los almacenes
const STORE_SCHEMAS = {
  users: { keyPath: 'id', autoIncrement: true },
  progress: { keyPath: 'userId' },
  achievements: { keyPath: ['userId', 'achievementId'] },
  activities: { keyPath: 'id', autoIncrement: true },
  forum: { 
    keyPath: 'id', 
    autoIncrement: true,
    indexes: {
      'userId_idx': { keyPath: 'userId', unique: false },
      'date_idx': { keyPath: 'date', unique: false },
      'pinned_idx': { keyPath: 'pinned', unique: false },
      'type_idx': { keyPath: 'type', unique: false },
      'isWelcome_idx': { keyPath: 'isWelcome', unique: true }
    }
  },
  statistics: { keyPath: 'id', autoIncrement: true }
};

// Clase principal del servicio de base de datos
class DatabaseService {
  constructor() {
    this.db = null;
    this.dbInitialized = false;
    this.initializationPromise = null;
    this.initializationError = null;
    this.initializationPromise = this.initDatabase().catch(error => {
      console.error('Error al inicializar la base de datos:', error);
      this.initializationError = error;
      throw error;
    });
  }

  // Inicializar la base de datos
  async initDatabase() {
    if (this.db) {
      return this.db;
    }
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => {
        reject('Error al abrir la base de datos');
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Crear almacenes de datos
        if (!db.objectStoreNames.contains(STORES.users)) {
          db.createObjectStore(STORES.users, STORE_SCHEMAS.users);
        }

        if (!db.objectStoreNames.contains(STORES.progress)) {
          const progressStore = db.createObjectStore(STORES.progress, STORE_SCHEMAS.progress);
          progressStore.createIndex('userId_idx', 'userId', { unique: true });
        }

        if (!db.objectStoreNames.contains(STORES.achievements)) {
          const achievementsStore = db.createObjectStore(STORES.achievements, STORE_SCHEMAS.achievements);
          achievementsStore.createIndex('userId_idx', 'userId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.activities)) {
          const activitiesStore = db.createObjectStore(STORES.activities, STORE_SCHEMAS.activities);
          activitiesStore.createIndex('type_idx', 'type', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.forum)) {
          const forumStore = db.createObjectStore(STORES.forum, STORE_SCHEMAS.forum);
          forumStore.createIndex('userId_idx', 'userId', { unique: false });
          forumStore.createIndex('date_idx', 'date', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.statistics)) {
          const statisticsStore = db.createObjectStore(STORES.statistics, STORE_SCHEMAS.statistics);
          statisticsStore.createIndex('type_idx', 'type', { unique: false });
          statisticsStore.createIndex('date_idx', 'date', { unique: false });
        }
      };
    });
  }

  async ensureInitialized() {
    try {
      if (this.initializationError) {
        throw new Error(`Error en la base de datos: ${this.initializationError.message}`);
      }
      if (!this.dbInitialized) {
        await this.initializationPromise;
        this.dbInitialized = true;
      }
      return true;
    } catch (error) {
      console.error('Error al asegurar la inicialización de la base de datos:', error);
      throw error;
    }
  }

  // Métodos genéricos CRUD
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

  async getAll(storeName, options = {}) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        let result = request.result;
        
        // Aplicar filtros si existen
        if (options.filters) {
          result = result.filter(item => {
            return Object.entries(options.filters).every(([key, value]) => 
              item[key] === value
            );
          });
        }

        // Ordenar si se especifica
        if (options.sortBy) {
          const { field, order = 'asc' } = options.sortBy;
          result.sort((a, b) => {
            if (order === 'asc') {
              return a[field] > b[field] ? 1 : -1;
            }
            return a[field] < b[field] ? 1 : -1;
          });
        }

        // Aplicar paginación si se especifica
        if (options.pagination) {
          const { page = 1, limit = 10 } = options.pagination;
          const start = (page - 1) * limit;
          const end = start + limit;
          result = result.slice(start, end);
        }

        resolve(result);
      };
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

  // Métodos específicos para cada almacén
  async getUserProgress(userId) {
    return this.get(STORES.progress, userId);
  }

  async updateUserProgress(progressData) {
    return this.update(STORES.progress, progressData);
  }

  async getUserAchievements(userId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORES.achievements, 'readonly');
      const store = transaction.objectStore(STORES.achievements);
      const index = store.index('userId_idx');
      const request = index.getAll(userId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addAchievement(achievementData) {
    return this.add(STORES.achievements, achievementData);
  }

  async getActivitiesByType(type) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORES.activities, 'readonly');
      const store = transaction.objectStore(STORES.activities);
      const index = store.index('type_idx');
      const request = index.getAll(type);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getForumPostsByUser(userId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORES.forum, 'readonly');
      const store = transaction.objectStore(STORES.forum);
      const index = store.index('userId_idx');
      const request = index.getAll(userId);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getRecentForumPosts(limit = 10) {
    const result = await this.getPublicaciones(1, limit, {
      filters: { isDeleted: false }
    });
    return result.posts;
  }

  async cleanupForumPosts() {
    await this.ensureInitialized();
    try {
      const transaction = this.db.transaction(STORES.forum, 'readwrite');
      const store = transaction.objectStore(STORES.forum);
      const request = store.getAll();

      request.onsuccess = () => {
        const posts = request.result;
        posts.forEach(post => {
          if (!post.userId || !post.date || post.isDeleted) {
            store.delete(post.id);
          }
        });
      };

      return new Promise((resolve, reject) => {
        transaction.oncomplete = () => resolve(true);
        transaction.onerror = () => reject(transaction.error);
      });
    } catch (error) {
      console.error('Error al limpiar publicaciones:', error);
      throw error;
    }
  }

  async getPublicaciones(page = 1, limit = 10, options = {}) {
    await this.ensureInitialized();
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(STORES.forum, 'readonly');
      const store = transaction.objectStore(STORES.forum);
      
      // Usar el índice de fecha para ordenar
      const index = store.index('date_idx');
      const request = index.getAll();

      request.onsuccess = () => {
        let result = request.result;

        // Filtrar publicaciones inválidas
        result = result.filter(post => post && post.userId && post.date && (!post.isDeleted));

        // Aplicar filtros adicionales
        if (options.filters) {
          result = result.filter(item => {
            return Object.entries(options.filters).every(([key, value]) => 
              item[key] === value
            );
          });
        }

        // Ordenar por fecha descendente
        result.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Calcular total de páginas
        const totalItems = result.length;
        const totalPages = Math.ceil(totalItems / limit);

        // Aplicar paginación
        const start = (page - 1) * limit;
        const end = start + limit;
        const paginatedResult = result.slice(start, end);

        resolve({
          posts: paginatedResult,
          pagination: {
            currentPage: page,
            totalPages,
            totalItems,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
          }
        });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteForumPost(postId, userId) {
    await this.ensureInitialized();
    try {
      const post = await this.get(STORES.forum, postId);
      if (!post) {
        throw new Error('Publicación no encontrada');
      }

      // Verificar si es una publicación válida y no es mensaje de bienvenida
      if (!post.userId || !post.date) {
        throw new Error('Publicación inválida');
      }
      if (post.isWelcome) {
        throw new Error('No se puede eliminar el mensaje de bienvenida');
      }

      // Marcar como eliminado en lugar de eliminar físicamente
      post.isDeleted = true;
      post.deletedAt = new Date().toISOString();
      post.deletedBy = userId;
      
      await this.update(STORES.forum, post);
      return true;
    } catch (error) {
      console.error('Error al eliminar la publicación:', error);
      throw error;
    }
  }
}

// Exportar una instancia única del servicio
export const databaseService = new DatabaseService();