#!/usr/bin/env node

// Script para configurar la base de datos PostgreSQL desde cero
// Este script crea todas las tablas necesarias para la aplicación

import { Pool } from 'pg';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Obtener __dirname en módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Cargar variables de entorno
import 'dotenv/config';

// Configuración de conexión a PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: false // Deshabilitar SSL para conexión local
});

// Leer el archivo SQL
const sqlFile = join(__dirname, 'database_init.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

export async function setupDatabase() {
  let client;
  
  try {
    console.log('🚀 Iniciando configuración de base de datos...');
    console.log('📋 Conectando a PostgreSQL...');
    
    // Obtener cliente de conexión
    client = await pool.connect();
    console.log('✅ Conexión establecida');
    
    // Ejecutar el script SQL
    console.log('📊 Ejecutando script SQL...');
    await client.query(sql);
    console.log('✅ Script SQL ejecutado correctamente');
    
    // Verificar tablas creadas
    console.log('🔍 Verificando tablas creadas...');
    const result = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log('📋 Tablas creadas:');
    result.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });
    
    console.log('\n🎉 ¡Base de datos configurada exitosamente!');
    console.log('✅ Todas las tablas han sido creadas');
    
  } catch (error) {
    console.error('❌ Error al configurar la base de datos:', error.message);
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
  setupDatabase();
}