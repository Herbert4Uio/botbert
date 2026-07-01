import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AppModule } from './app.module';
import { Tenant } from './modules/tenant/schemas/tenant.schema';
import { Branch } from './modules/branch/schemas/branch.schema';
import { Category } from './modules/catalog/schemas/category.schema';
import { Product } from './modules/catalog/schemas/product.schema';

async function bootstrap() {
  console.log('Iniciando el script de semillas (Seed)...');
  const app = await NestFactory.createApplicationContext(AppModule);

  const tenantModel = app.get<Model<Tenant>>(getModelToken(Tenant.name));
  const branchModel = app.get<Model<Branch>>(getModelToken(Branch.name));
  const categoryModel = app.get<Model<Category>>(getModelToken(Category.name));
  const productModel = app.get<Model<Product>>(getModelToken(Product.name));

  // Verificar si ya existe un tenant
  const existingTenant = await tenantModel.findOne({ name: 'WhatBot Corp' });
  if (existingTenant) {
    console.log('Los datos semilla ya han sido creados previamente.');
    await app.close();
    return;
  }

  console.log('Creando Tenant...');
  const tenant = await tenantModel.create({
    name: 'WhatBot Corp',
    plan: 'premium',
    isActive: true,
  });

  console.log('Creando Sucursal (Branch)...');
  const branch = await branchModel.create({
    tenantId: tenant._id,
    name: 'Sucursal Principal',
    city: 'La Paz',
    address: 'Av. Siempre Viva 123',
    whatsappNumber: '59100000000',
    systemPrompt: 'Eres un vendedor estrella de la tienda WhatBot Corp. Tu objetivo es ayudar al cliente a encontrar el producto ideal y cerrar la venta. Sé muy amable y persuasivo. Utiliza emojis ocasionalmente.',
    isActive: true,
  });

  console.log('Creando Categoría...');
  const category = await categoryModel.create({
    tenantId: tenant._id,
    name: 'Electrónica',
    isActive: true,
  });

  console.log('Creando Productos...');
  await productModel.create([
    {
      tenantId: tenant._id,
      categoryId: category._id,
      codeProduct: 'PROD-001',
      name: 'Auriculares Inalámbricos',
      description: 'Auriculares bluetooth con cancelación de ruido, batería de 20 horas. Ideales para música y trabajo.',
      price: 50.0,
      keywords: ['audifonos', 'auriculares', 'bluetooth', 'musica', 'inalambricos'],
      isActive: true,
    },
    {
      tenantId: tenant._id,
      categoryId: category._id,
      codeProduct: 'PROD-002',
      name: 'Smartwatch Deportivo',
      description: 'Reloj inteligente para deporte, monitor de ritmo cardíaco, resistente al agua.',
      price: 80.0,
      keywords: ['reloj', 'smartwatch', 'deporte', 'fitness', 'agua'],
      isActive: true,
    }
  ]);

  console.log('¡Datos semilla insertados correctamente!');
  console.log('ID del Tenant:', tenant._id);
  console.log('ID de la Sucursal:', branch._id);
  
  await app.close();
}

bootstrap().catch(err => {
  console.error('Error al ejecutar el seed:', err);
  process.exit(1);
});
