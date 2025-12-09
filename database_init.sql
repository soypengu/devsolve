-- Script SQL para crear la base de datos PostgreSQL desde cero
-- Basado en el esquema de src/database/schema.js

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP,
    activo BOOLEAN DEFAULT true
);

-- Índice para mejorar búsquedas por email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Tabla de estadísticas de usuario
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Índice para búsquedas rápidas por user_id
CREATE INDEX IF NOT EXISTS idx_user_stats_user_id ON user_stats(user_id);

-- Tabla de logros
CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(255),
    xp_recompensa INTEGER DEFAULT 0,
    es_inicial BOOLEAN DEFAULT false,
    nivel_requerido INTEGER DEFAULT 1
);

-- Índice para búsquedas por nombre de logro
CREATE INDEX IF NOT EXISTS idx_achievements_nombre ON achievements(nombre);

-- Tabla de logros de usuario (relación muchos a muchos)
CREATE TABLE IF NOT EXISTS user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    achievement_id INTEGER NOT NULL,
    fecha_obtenido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE,
    UNIQUE(user_id, achievement_id)
);

-- Índices para búsquedas eficientes
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement_id ON user_achievements(achievement_id);

-- Tabla de tecnologías
CREATE TABLE IF NOT EXISTS technologies (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    nivel_requerido INTEGER DEFAULT 1
);

-- Índice para búsquedas por nombre de tecnología
CREATE INDEX IF NOT EXISTS idx_technologies_nombre ON technologies(nombre);

-- Tabla de tecnologías de usuario (relación muchos a muchos)
CREATE TABLE IF NOT EXISTS user_technologies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    technology_id INTEGER NOT NULL,
    nivel_dominio INTEGER DEFAULT 0,
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE,
    UNIQUE(user_id, technology_id)
);

-- Índices para búsquedas eficientes
CREATE INDEX IF NOT EXISTS idx_user_technologies_user_id ON user_technologies(user_id);
CREATE INDEX IF NOT EXISTS idx_user_technologies_technology_id ON user_technologies(technology_id);

-- Comentarios para documentar la base de datos
COMMENT ON TABLE users IS 'Tabla principal de usuarios del sistema';
COMMENT ON TABLE user_stats IS 'Estadísticas y progreso de cada usuario';
COMMENT ON TABLE achievements IS 'Logros disponibles en el sistema';
COMMENT ON TABLE user_achievements IS 'Relación entre usuarios y sus logros obtenidos';
COMMENT ON TABLE technologies IS 'Tecnologías disponibles para aprender';
COMMENT ON TABLE user_technologies IS 'Relación entre usuarios y sus tecnologías en progreso';

-- Tabla de actividades
CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    tipo VARCHAR(100),
    dificultad VARCHAR(100),
    xp INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para actividades
CREATE INDEX IF NOT EXISTS idx_activities_tipo ON activities(tipo);
CREATE INDEX IF NOT EXISTS idx_activities_dificultad ON activities(dificultad);

-- Verificar que las tablas se hayan creado correctamente
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';