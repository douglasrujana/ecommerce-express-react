import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Limpiar categorías existentes para evitar conflictos
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  // Crear categorías principales con jerarquía
  const electronicsCategory = await prisma.category.create({
    data: {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Electronic devices and gadgets',
      isActive: true,
      sortOrder: 1,
    },
  });

  const clothingCategory = await prisma.category.create({
    data: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Fashion and apparel for all occasions',
      isActive: true,
      sortOrder: 2,
    },
  });

  const booksCategory = await prisma.category.create({
    data: {
      name: 'Books',
      slug: 'books',
      description: 'Books and educational materials',
      isActive: true,
      sortOrder: 3,
    },
  });

  const homeGardenCategory = await prisma.category.create({
    data: {
      name: 'Home & Garden',
      slug: 'home-garden',
      description: 'Home improvement and garden supplies',
      isActive: true,
      sortOrder: 4,
    },
  });

  // Crear subcategorías para demostrar jerarquía
  const smartphonesCategory = await prisma.category.create({
    data: {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Latest smartphones and mobile devices',
      parentId: electronicsCategory.id,
      isActive: true,
      sortOrder: 1,
    },
  });

  const laptopsCategory = await prisma.category.create({
    data: {
      name: 'Laptops',
      slug: 'laptops',
      description: 'Laptops and portable computers',
      parentId: electronicsCategory.id,
      isActive: true,
      sortOrder: 2,
    },
  });

  const mensClothingCategory = await prisma.category.create({
    data: {
      name: "Men's Clothing",
      slug: 'mens-clothing',
      description: 'Fashion for men',
      parentId: clothingCategory.id,
      isActive: true,
      sortOrder: 1,
    },
  });

  const womensClothingCategory = await prisma.category.create({
    data: {
      name: "Women's Clothing",
      slug: 'womens-clothing',
      description: 'Fashion for women',
      parentId: clothingCategory.id,
      isActive: true,
      sortOrder: 2,
    },
  });

  const categories = [
    electronicsCategory,
    clothingCategory,
    booksCategory,
    homeGardenCategory,
    smartphonesCategory,
    laptopsCategory,
    mensClothingCategory,
    womensClothingCategory,
  ];

  console.log('✅ Categorías creadas:', categories.length);

  // Crear productos con imágenes profesionales curadas (estilo Apple Store)
  const products = [
    {
      name: 'iPhone 15 Pro',
      description: 'Latest iPhone with advanced camera system and A17 Pro chip',
      price: 999.99,
      stock: 50,
      imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: smartphonesCategory.id, // Smartphones subcategory
    },
    {
      name: 'MacBook Air M2',
      description: 'Lightweight laptop with M2 chip and all-day battery life',
      price: 1199.99,
      stock: 25,
      imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: laptopsCategory.id, // Laptops subcategory
    },
    {
      name: 'Classic T-Shirt',
      description: 'Comfortable cotton t-shirt in various colors',
      price: 29.99,
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: mensClothingCategory.id, // Men's Clothing
    },
    {
      name: 'Denim Jeans',
      description: 'Premium denim jeans with perfect fit',
      price: 79.99,
      stock: 75,
      imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: mensClothingCategory.id, // Men's Clothing
    },
    {
      name: 'JavaScript: The Good Parts',
      description: 'Essential book for JavaScript developers',
      price: 34.99,
      stock: 40,
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: booksCategory.id, // Books
    },
    {
      name: 'Clean Code',
      description: 'A handbook of agile software craftsmanship',
      price: 42.99,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: booksCategory.id, // Books
    },
    {
      name: 'Indoor Plant Set',
      description: 'Beautiful set of 3 indoor plants for your home',
      price: 89.99,
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: homeGardenCategory.id, // Home & Garden
    },
    {
      name: 'Garden Tool Kit',
      description: 'Complete set of essential garden tools',
      price: 149.99,
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: homeGardenCategory.id, // Home & Garden
    },
    // Productos adicionales para un catálogo más rico
    {
      name: 'Wireless Headphones',
      description: 'Premium noise-cancelling wireless headphones',
      price: 299.99,
      stock: 35,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: electronicsCategory.id, // Electronics (main category)
    },
    {
      name: 'Smart Watch',
      description: 'Advanced fitness tracking and smart notifications',
      price: 399.99,
      stock: 40,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: electronicsCategory.id, // Electronics (main category)
    },
    {
      name: 'Leather Jacket',
      description: 'Genuine leather jacket with timeless style',
      price: 199.99,
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: womensClothingCategory.id, // Women's Clothing
    },
    {
      name: 'Sneakers',
      description: 'Comfortable running shoes for everyday wear',
      price: 129.99,
      stock: 60,
      imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=800&fit=crop&crop=center&auto=format&q=90',
      categoryId: mensClothingCategory.id, // Men's Clothing
    },
  ];
  
  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log('✅ Productos creados:', products.length);
  console.log('🎉 Seed completado exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });