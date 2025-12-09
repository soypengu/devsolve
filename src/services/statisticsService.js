import { databaseService } from './databaseService';

class StatisticsService {
  async getUserStatistics(userId) {
    try {
      const progress = await databaseService.getUserProgress(userId);
      const achievements = await databaseService.getUserAchievements(userId);
      const allUsers = await databaseService.getAll('users');
      const allProgress = await databaseService.getAll('progress');

      // Calcular nivel y progreso
      const nivel = Math.floor(progress.experienciaTotal / 500) + 1;
      const progresoNivel = ((progress.experienciaTotal % 500) / 500) * 100;

      // Calcular ranking
      const sortedUsers = allProgress
        .sort((a, b) => b.experienciaTotal - a.experienciaTotal);
      const userRank = sortedUsers.findIndex(p => p.userId === userId) + 1;

      // Contar medallas
      const medalCount = achievements.filter(a => a.completado).length;
      const totalMedals = 30; // Total de medallas disponibles

      // Calcular contribuciones (posts en foro, respuestas, etc)
      const contributions = await databaseService.getAll('forum_posts');
      const userContributions = contributions.filter(c => c.userId === userId).length;

      return {
        experienciaTotal: progress.experienciaTotal,
        misionesCompletadas: progress.misionesCompletadas,
        ejerciciosCompletados: progress.ejerciciosCompletados,
        rachaActual: progress.racha,
        rachaMaxima: progress.rachaMaxima || progress.racha,
        nivelActual: nivel,
        progresoNivel: progresoNivel,
        horasEstudio: progress.horasEstudio || 0,
        tasaCompletado: ((progress.misionesCompletadas + progress.ejerciciosCompletados) / (progress.misionesTotales + progress.ejerciciosTotales) * 100) || 0,
        ranking: userRank,
        totalUsuarios: allUsers.length,
        medallasObtenidas: medalCount,
        totalMedallas: totalMedals,
        contribucionesComunidad: userContributions
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      throw error;
    }
  }

  async updateUserProgress(userId, progressData) {
    try {
      const currentProgress = await databaseService.getUserProgress(userId);
      const updatedProgress = {
        ...currentProgress,
        ...progressData,
        ultimaActualizacion: new Date().toISOString()
      };

      await databaseService.update('progress', updatedProgress);
      return updatedProgress;
    } catch (error) {
      console.error('Error al actualizar progreso:', error);
      throw error;
    }
  }

  async registerActivity(userId, activityData) {
    try {
      const { tipo, duracion, experiencia } = activityData;
      const progress = await databaseService.getUserProgress(userId);

      const updates = {
        experienciaTotal: progress.experienciaTotal + experiencia
      };

      switch (tipo) {
        case 'ejercicio':
          updates.ejerciciosCompletados = (progress.ejerciciosCompletados || 0) + 1;
          break;
        case 'mision':
          updates.misionesCompletadas = (progress.misionesCompletadas || 0) + 1;
          break;
        case 'estudio':
          updates.horasEstudio = (progress.horasEstudio || 0) + (duracion / 60); // Convertir minutos a horas
          break;
      }

      await this.updateUserProgress(userId, updates);

      // Registrar la actividad en el historial
      await databaseService.add('activities', {
        userId,
        ...activityData,
        fecha: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error al registrar actividad:', error);
      throw error;
    }
  }
}

export const statisticsService = new StatisticsService();