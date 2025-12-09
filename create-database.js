#!/usr/bin/env node

// Script maestro para crear la base de datos PostgreSQL completa desde cero
// Este script:
// 1. Crea todas las tablas
// 2. Inserta datos iniciales
// 3. Verifica la instalación

import { setupDatabase } from './setup-database.js';
import { seedDatabase } from './seed-database.js';

async function createCompleteDatabase() {
  console.log('🚀 Iniciando creación completa de base de datos PostgreSQL...\n');
  
  try {
    // Paso 1: Crear tablas
    console.log('📋 PASO 1: Creando estructura de tablas...');
    await setupDatabase();
    console.log('✅ Estructura creada exitosamente\n');
    
    // Paso 2: Poblar con datos iniciales
    console.log('🌱 PASO 2: Insertando datos iniciales...');
    await seedDatabase();
    console.log('✅ Datos iniciales insertados exitosamente\n');
    
    console.log('🎉 ¡BASE DE DATOS CREADA COMPLETAMENTE!');
    console.log('✅ Todas las tablas han sido creadas');
    console.log('✅ Datos iniciales han sido insertados');
    console.log('✅ La base de datos está lista para usar');
    
  } catch (error) {
    console.error('❌ Error en la creación de la base de datos:', error.message);
    process.exit(1);
  }
}

// Ejecutar el script
if (import.meta.url === `file://${process.argv[1]}`) {
  createCompleteDatabase();
}                                                                                                                                                                                                                                                                                                                                                                                                                                                     
