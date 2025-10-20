import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class PrismaDiagnostics {
  private schemaPath: string;
  private schemaDir: string;

  constructor() {
    // Ruta real del schema.prisma
    this.schemaPath = path.resolve(__dirname, '../../prisma/schema.prisma');
    this.schemaDir = path.dirname(this.schemaPath);
  }

  async checkPrismaSetup(): Promise<void> {
    console.log('\n🔍 Diagnóstico Prisma:');
    
    try {
      // 1. Verificar si existe el schema
      if (!fs.existsSync(this.schemaPath)) {
        console.log('❌ Schema de Prisma no encontrado en:', this.schemaPath);
        return;
      }
      console.log('✅ Schema de Prisma encontrado');

      // 2. Leer y analizar el schema
      const schema = fs.readFileSync(this.schemaPath, 'utf-8');
      const outputMatch = schema.match(/output\s*=\s*"([^"]+)"/);
      const outputPath = outputMatch ? outputMatch[1] : '@prisma/client';
      const isCustomOutput = outputPath !== '@prisma/client';

      console.log(`📄 Ruta de salida configurada: ${outputPath}`);

      // 3. Verificar cliente generado
      const resolvedClientPath = isCustomOutput
        ? path.resolve(this.schemaDir, outputPath)
        : path.resolve(__dirname, '../../../node_modules/@prisma/client');

      const clientIndexPath = path.join(resolvedClientPath, 'index.js');
      const clientExists = fs.existsSync(clientIndexPath);
      
      console.log(`📦 Cliente generado: ${clientExists ? '✅ Sí' : '❌ No'}`);

      if (!clientExists) {
        console.log('💡 Ejecuta: npx prisma generate');
        return;
      }

      // 4. Probar conexión
      await this.testConnection();

    } catch (error) {
      console.error('❌ Error en diagnóstico:', error);
    }
  }

  private async testConnection(): Promise<void> {
    let prisma: PrismaClient | null = null;
    
    try {
      prisma = new PrismaClient();
      await prisma.$connect();
      console.log('✅ Conexión a base de datos exitosa');

      // Probar query simple
      const result = await prisma.$queryRaw`SELECT 1 + 1 as result`;
      console.log('✅ Query de prueba ejecutada correctamente');

    } catch (error) {
      console.error('❌ Error de conexión a BD:', (error as Error).message);
      console.log('💡 Verifica tu DATABASE_URL en el archivo .env');
    } finally {
      if (prisma) {
        await prisma.$disconnect();
        console.log('🔌 Conexión cerrada');
      }
    }
  }

  async checkModels(): Promise<void> {
    let prisma: PrismaClient | null = null;
    
    try {
      prisma = new PrismaClient();
      await prisma.$connect();

      console.log('\n📊 Verificando modelos:');

      // Verificar si las tablas existen
      const tables = ['User', 'Category', 'Product', 'Order', 'OrderItem'];
      
      for (const table of tables) {
        try {
          const tableName = table.toLowerCase();
          const count = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM ${tableName}`);
          console.log(`✅ Tabla ${table}: existe`);
        } catch (error) {
          console.log(`❌ Tabla ${table}: no existe o error`);
        }
      }

    } catch (error) {
      console.error('❌ Error verificando modelos:', (error as Error).message);
    } finally {
      if (prisma) {
        await prisma.$disconnect();
      }
    }
  }
}

// Script ejecutable
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const diagnostics = new PrismaDiagnostics();
  
  console.log('🚀 Iniciando diagnóstico de Prisma...');
  
  await diagnostics.checkPrismaSetup();
  await diagnostics.checkModels();
  
  console.log('\n✨ Diagnóstico completado');
}