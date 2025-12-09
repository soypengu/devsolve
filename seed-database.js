#!/usr/bin/env node

// Script para poblar la base de datos con datos iniciales
// Basado en src/database/initData.js

import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

// Datos iniciales
const initialTechnologies = [
  {
    nombre: 'Java',
    descripcion: 'Lenguaje de programación orientado a objetos',
    nivel_requerido: 1
  },
  {
    nombre: 'Python',
    descripcion: 'Lenguaje de programación de alto nivel',
    nivel_requerido: 1
  },
  {
    nombre: 'JavaScript',
    descripcion: 'Lenguaje de programación para desarrollo web',
    nivel_requerido: 1
  }
];

const initialAchievements = [
  {
    nombre: 'Primeros Pasos',
    descripcion: 'Completaste tu registro en DevSolve',
    icono: 'star',
    xp_recompensa: 100,
    es_inicial: true,
    nivel_requerido: 1
  },
  {
    nombre: 'Explorador Novato',
    descripcion: 'Completaste tu primera misión',
    icono: 'school',
    xp_recompensa: 150,
    es_inicial: true,
    nivel_requerido: 1
  }
];

// Cargar variables de entorno
import 'dotenv/config';

// Configuración de conexión a PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false // Deshabilitar SSL para conexión local
});

export async function seedDatabase() {
  let client;
  
  try {
    console.log('🌱 Iniciando poblamiento de base de datos...');
    
    // Obtener cliente de conexión
    client = await pool.connect();
    console.log('✅ Conexión establecida');
    
    // Insertar tecnologías iniciales
    console.log('📚 Insertando tecnologías iniciales...');
    for (const tech of initialTechnologies) {
      const query = `
        INSERT INTO technologies (nombre, descripcion, nivel_requerido)
        VALUES ($1, $2, $3)
        ON CONFLICT (nombre) DO NOTHING;
      `;
      await client.query(query, [tech.nombre, tech.descripcion, tech.nivel_requerido]);
    }
    console.log('✅ Tecnologías insertadas');
    
    // Insertar logros iniciales
    console.log('🏆 Insertando logros iniciales...');
    for (const achievement of initialAchievements) {
      const query = `
        INSERT INTO achievements (nombre, descripcion, icono, xp_recompensa, es_inicial, nivel_requerido)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (nombre) DO NOTHING;
      `;
      await client.query(query, [
        achievement.nombre,
        achievement.descripcion,
        achievement.icono,
        achievement.xp_recompensa,
        achievement.es_inicial,
        achievement.nivel_requerido
      ]);
    }
    console.log('✅ Logros insertados');
    console.log('👤 Insertando usuario admin...');
    const adminEmail = 'adminaxel@gmail.com';
    const adminPasswordHash = bcrypt.hashSync('admin', 10);
    await client.query(
      `INSERT INTO users (nombre, email, password, fecha_registro, ultimo_login, activo)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, true)
       ON CONFLICT (email) DO NOTHING;`,
      ['Administrador', adminEmail, adminPasswordHash]
    );
    const adminRow = await client.query('SELECT id FROM users WHERE email = $1', [adminEmail]);
    if (adminRow.rows.length > 0) {
      const adminId = adminRow.rows[0].id;
      await client.query(
        `INSERT INTO user_stats (user_id, experiencia_total, nivel, racha_actual, racha_maxima, ultima_actividad, misiones_completadas, ejercicios_completados, horas_estudio, puntos_foro)
         VALUES ($1, 2500, 7, 3, 5, CURRENT_TIMESTAMP, 10, 20, 12, 5)
         ON CONFLICT (user_id) DO UPDATE SET
           experiencia_total=EXCLUDED.experiencia_total,
           nivel=EXCLUDED.nivel,
           racha_actual=EXCLUDED.racha_actual,
           racha_maxima=EXCLUDED.racha_maxima,
           ultima_actividad=EXCLUDED.ultima_actividad,
           misiones_completadas=EXCLUDED.misiones_completadas,
           ejercicios_completados=EXCLUDED.ejercicios_completados,
           horas_estudio=EXCLUDED.horas_estudio,
           puntos_foro=EXCLUDED.puntos_foro;`,
        [adminId]
      );
      const javaIdRow = await client.query('SELECT id FROM technologies WHERE nombre=$1 LIMIT 1', ['Java']);
      if (javaIdRow.rows.length) {
        await client.query(
          `INSERT INTO user_technologies (user_id, technology_id, nivel_dominio)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, technology_id) DO NOTHING;`,
          [adminId, javaIdRow.rows[0].id, 5]
        );
      }
    }
    console.log('✅ Usuario admin insertado');

    console.log('👤 Insertando usuario ejemplo...');
    const sampleEmail = 'ejemplo@devsolve.com';
    const samplePasswordHash = bcrypt.hashSync('123456', 10);
    await client.query(
      `INSERT INTO users (nombre, email, password, fecha_registro, ultimo_login, activo)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, true)
       ON CONFLICT (email) DO NOTHING;`,
      ['Usuario Ejemplo', sampleEmail, samplePasswordHash]
    );
    const sampleRow = await client.query('SELECT id FROM users WHERE email = $1', [sampleEmail]);
    if (sampleRow.rows.length > 0) {
      const sampleId = sampleRow.rows[0].id;
      await client.query(
        `INSERT INTO user_stats (user_id, experiencia_total, nivel, racha_actual, racha_maxima, ultima_actividad, misiones_completadas, ejercicios_completados, horas_estudio, puntos_foro)
         VALUES ($1, 1200, 4, 5, 6, CURRENT_TIMESTAMP, 7, 15, 20, 8)
         ON CONFLICT (user_id) DO UPDATE SET
           experiencia_total=EXCLUDED.experiencia_total,
           nivel=EXCLUDED.nivel,
           racha_actual=EXCLUDED.racha_actual,
           racha_maxima=EXCLUDED.racha_maxima,
           ultima_actividad=EXCLUDED.ultima_actividad,
           misiones_completadas=EXCLUDED.misiones_completadas,
           ejercicios_completados=EXCLUDED.ejercicios_completados,
           horas_estudio=EXCLUDED.horas_estudio,
           puntos_foro=EXCLUDED.puntos_foro;`,
        [sampleId]
      );
      const javaIdRow2 = await client.query('SELECT id FROM technologies WHERE nombre=$1 LIMIT 1', ['Java']);
      if (javaIdRow2.rows.length) {
        await client.query(
          `INSERT INTO user_technologies (user_id, technology_id, nivel_dominio)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, technology_id) DO NOTHING;`,
          [sampleId, javaIdRow2.rows[0].id, 2]
        );
      }
    }
    console.log('✅ Usuario ejemplo insertado');
    console.log('🔗 Asignando relaciones de ejemplo...');
    const sampleUserRes = await client.query('SELECT id FROM users WHERE email = $1', ['ejemplo@devsolve.com']);
    const sampleUserId = sampleUserRes.rows[0]?.id;
    if (sampleUserId) {
      const techIdsRes = await client.query('SELECT id FROM technologies LIMIT 3');
      const achIdsRes = await client.query('SELECT id FROM achievements LIMIT 2');
      for (const t of techIdsRes.rows) {
        await client.query(
          `INSERT INTO user_technologies (user_id, technology_id, nivel_dominio)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, technology_id) DO NOTHING;`,
          [sampleUserId, t.id, 1]
        );
      }
      for (const a of achIdsRes.rows) {
        await client.query(
          `INSERT INTO user_achievements (user_id, achievement_id)
           VALUES ($1, $2)
           ON CONFLICT (user_id, achievement_id) DO NOTHING;`,
          [sampleUserId, a.id]
        );
      }
    }
    console.log('✅ Relaciones de ejemplo asignadas');
    
    // Verificar datos insertados
    console.log('🔍 Verificando datos insertados...');
    
    const techCount = await client.query('SELECT COUNT(*) as count FROM technologies');
    const achievementCount = await client.query('SELECT COUNT(*) as count FROM achievements');
    
    console.log(`📊 Tecnologías totales: ${techCount.rows[0].count}`);
    console.log(`🏆 Logros totales: ${achievementCount.rows[0].count}`);
    
    console.log('\n🎉 ¡Base de datos poblada exitosamente!');
    
  } catch (error) {
    console.error('❌ Error al poblar la base de datos:', error.message);
    process.exit(1);
  } finally {
    if (client) {
      client.release();
    }
    await pool.end();
  }
}

// Ejecutar el script si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase();
}