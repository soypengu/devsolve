import { databaseService } from './databaseService';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.initFromLocalStorage();
  }

  initFromLocalStorage() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      this.currentUser = JSON.parse(userJson);
    }
  }

  async initializeUser(user) {
    try {
      let progress = await databaseService.getUserProgress(user.id);
      if (!progress) {
        progress = {
          userId: user.id,
          experienciaTotal: 0,
          nivel: 1,
          misionesCompletadas: 0,
          ejerciciosCompletados: 0,
          racha: 0,
          ultimoAcceso: new Date().toISOString()
        };
        await databaseService.add('progress', progress);
      }

      this.currentUser = user;
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    } catch (error) {
      throw new Error('Error al inicializar usuario: ' + error.message);
    }
  }

  async register({ nombre, email, password }) {
    try {
      const r = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, password })
      });
      let j
      try {
        j = await r.json()
      } catch {
        const t = await r.text()
        throw new Error(t || 'Respuesta vacía del servidor')
      }
      if (!r.ok) throw new Error(j.error || 'Registro fallido');
      return this.initializeUser(j.data);
    } catch (error) {
      throw new Error('Error al registrar usuario: ' + error.message);
    }
  }

  async login({ email, password }) {
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      let j
      try {
        j = await r.json()
      } catch {
        const t = await r.text()
        throw new Error(t || 'Respuesta vacía del servidor')
      }
      if (!r.ok) throw new Error(j.error || 'Credenciales inválidas');
      return this.initializeUser(j.data);
    } catch (error) {
      throw new Error('Error al iniciar sesión: ' + error.message);
    }
  }

  getCurrentUser() {
    return this.currentUser;
  }

  async updateUserProfile(updateData) {
    try {
      if (!this.currentUser) {
        throw new Error('No hay usuario autenticado');
      }

      const user = await databaseService.get('users', this.currentUser.id);
      if (!user) {
        throw new Error('Usuario no encontrado');
      }

      const updatedUser = { ...user, ...updateData };
      await databaseService.update('users', updatedUser);

      this.currentUser = updatedUser;
      localStorage.setItem('user', JSON.stringify(updatedUser));

      return updatedUser;
    } catch (error) {
      throw new Error('Error al actualizar perfil: ' + error.message);
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('user');
  }

  // Métodos para el panel de administración
  async getUsers() {
    try {
      return await databaseService.getAll('users');
    } catch (error) {
      throw new Error('Error al obtener usuarios: ' + error.message);
    }
  }

  async getActivities() {
    try {
      return await databaseService.getAll('activities');
    } catch (error) {
      throw new Error('Error al obtener actividades: ' + error.message);
    }
  }

  async getAchievements() {
    try {
      return await databaseService.getAll('achievements');
    } catch (error) {
      throw new Error('Error al obtener logros: ' + error.message);
    }
  }

  async getStatistics() {
    try {
      return await databaseService.getAll('statistics');
    } catch (error) {
      throw new Error('Error al obtener estadísticas: ' + error.message);
    }
  }
}

export const authService = new AuthService();