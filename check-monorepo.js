#!/usr/bin/env node

/**
 * MONOREPO HEALTH CHECK
 * 
 * Script para verificar que el monorepo esté configurado correctamente
 * y que todos los servicios puedan iniciarse.
 */

import { execSync } from 'child_process';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

console.log('🔍 Verificando configuración del monorepo...\n');

// ============================================================================
// VERIFICAR ESTRUCTURA DE ARCHIVOS
// ============================================================================

const requiredFiles = [
  'package.json',
  'turbo.json',
  'client/package.json',
  'server/package.json',
  'shared/package.json',
  'server/.env',
  'client/.env',
];

console.log('📁 Verificando estructura de archivos...');
let missingFiles = [];

requiredFiles.forEach(file => {
  if (existsSync(file)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} - FALTA`);
    missingFiles.push(file);
  }
});

if (missingFiles.length > 0) {
  console.log(`\n❌ Faltan ${missingFiles.length} archivos requeridos`);
  process.exit(1);
}

// ============================================================================
// VERIFICAR SCRIPTS DE DESARROLLO
// ============================================================================

console.log('\n📋 Verificando scripts de desarrollo...');

const workspaces = ['client', 'server', 'shared'];
let missingScripts = [];

workspaces.forEach(workspace => {
  try {
    const packageJson = JSON.parse(readFileSync(join(workspace, 'package.json'), 'utf8'));
    if (packageJson.scripts && packageJson.scripts.dev) {
      console.log(`   ✅ ${workspace}: ${packageJson.scripts.dev}`);
    } else {
      console.log(`   ❌ ${workspace}: Script 'dev' no encontrado`);
      missingScripts.push(workspace);
    }
  } catch (error) {
    console.log(`   ❌ ${workspace}: Error leyendo package.json`);
    missingScripts.push(workspace);
  }
});

if (missingScripts.length > 0) {
  console.log(`\n❌ Faltan scripts 'dev' en ${missingScripts.length} workspaces`);
  process.exit(1);
}

// ============================================================================
// VERIFICAR CONFIGURACIÓN DE TURBO
// ============================================================================

console.log('\n⚡ Verificando configuración de Turbo...');

try {
  const turboConfig = JSON.parse(readFileSync('turbo.json', 'utf8'));
  
  if (turboConfig.pipeline && turboConfig.pipeline.dev) {
    console.log('   ✅ Pipeline "dev" configurado');
    
    if (turboConfig.pipeline.dev.persistent) {
      console.log('   ✅ Modo persistente habilitado');
    } else {
      console.log('   ⚠️  Modo persistente no habilitado (recomendado para dev)');
    }
    
    if (turboConfig.pipeline.dev.cache === false) {
      console.log('   ✅ Cache deshabilitado para desarrollo');
    } else {
      console.log('   ⚠️  Cache habilitado (puede causar problemas en desarrollo)');
    }
  } else {
    console.log('   ❌ Pipeline "dev" no encontrado');
    process.exit(1);
  }
} catch (error) {
  console.log('   ❌ Error leyendo turbo.json:', error.message);
  process.exit(1);
}

// ============================================================================
// VERIFICAR VARIABLES DE ENTORNO
// ============================================================================

console.log('\n🔐 Verificando variables de entorno...');

// Server .env
try {
  const serverEnv = readFileSync('server/.env', 'utf8');
  const hasDatabase = serverEnv.includes('DATABASE_URL');
  const hasPort = serverEnv.includes('PORT');
  
  console.log(`   ${hasDatabase ? '✅' : '❌'} SERVER: DATABASE_URL`);
  console.log(`   ${hasPort ? '✅' : '❌'} SERVER: PORT`);
} catch (error) {
  console.log('   ❌ SERVER: Error leyendo .env');
}

// Client .env
try {
  const clientEnv = readFileSync('client/.env', 'utf8');
  const hasApiUrl = clientEnv.includes('VITE_API_BASE_URL');
  
  console.log(`   ${hasApiUrl ? '✅' : '❌'} CLIENT: VITE_API_BASE_URL`);
} catch (error) {
  console.log('   ❌ CLIENT: Error leyendo .env');
}

// ============================================================================
// VERIFICAR DEPENDENCIAS
// ============================================================================

console.log('\n📦 Verificando dependencias...');

try {
  console.log('   🔄 Verificando node_modules...');
  execSync('npm list --depth=0', { stdio: 'pipe' });
  console.log('   ✅ Dependencias raíz instaladas');
} catch (error) {
  console.log('   ❌ Problemas con dependencias raíz');
}

workspaces.forEach(workspace => {
  try {
    execSync(`npm list --depth=0`, { cwd: workspace, stdio: 'pipe' });
    console.log(`   ✅ ${workspace}: Dependencias instaladas`);
  } catch (error) {
    console.log(`   ❌ ${workspace}: Problemas con dependencias`);
  }
});

// ============================================================================
// RESUMEN Y RECOMENDACIONES
// ============================================================================

console.log('\n🎉 Verificación completada!');
console.log('\n📋 Para iniciar el monorepo:');
console.log('   npm run dev');
console.log('\n🌐 URLs esperadas:');
console.log('   Frontend: http://localhost:5173');
console.log('   Backend:  http://localhost:3001');
console.log('   API:      http://localhost:3001/api');
console.log('\n🔗 Para probar el CategoryManager:');
console.log('   http://localhost:5173/admin/categories');