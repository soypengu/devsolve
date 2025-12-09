// Esquema de la base de datos SQLite

export const userSchema = `
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP,
    activo BOOLEAN DEFAULT true
  );
`;

export const statsSchema = `
  CREATE TABLE IF NOT EXISTS user_stats (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    experiencia_total INTEGER DEFAULT 0,
    nivel INTEGER DEFAULT 1,
    racha_actual INTEGER DEFAULT 0,
    racha_maxima INTEGER DEFAULT 0,
    ultima_actividad TIMESTAMP,
    misiones_completadas INTEGER DEFAULT 0,
    ejercicios_completados INTEGER DEFAULT 0,
    horas_estudio INTEGER DEFAULT 0,
    puntos_foro INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`;

export const achievementsSchema = `
  CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    icono TEXT,
    xp_recompensa INTEGER DEFAULT 0,
    es_inicial BOOLEAN DEFAULT false,
    nivel_requerido INTEGER DEFAULT 1
  );
`;

export const userAchievementsSchema = `
  CREATE TABLE IF NOT EXISTS user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    achievement_id INTEGER NOT NULL,
    fecha_obtenido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (achievement_id) REFERENCES achievements(id)
  );
`;

export const technologiesSchema = `
  CREATE TABLE IF NOT EXISTS technologies (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    nivel_requerido INTEGER DEFAULT 1
  );
`;

export const userTechnologiesSchema = `
  CREATE TABLE IF NOT EXISTS user_technologies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    technology_id INTEGER NOT NULL,
    nivel_dominio INTEGER DEFAULT 0,
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (technology_id) REFERENCES technologies(id)
  );
`;