# Design Document - Category CRUD

## Overview

El sistema de CRUD de categorías implementa una arquitectura limpia con separación clara de responsabilidades. Utiliza un patrón Repository para el acceso a datos, servicios para la lógica de negocio, y controladores para el manejo de requests HTTP. El diseño soporta jerarquías multinivel con validaciones robustas y optimizaciones de performance.

## Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Layer                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │ Admin Dashboard │  │ Category Pages  │  │ Navigation  │ │
│  │ (React/Next.js) │  │ (Public)        │  │ Menu        │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                     API Layer                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │ CategoryController│ │ Validation      │  │ Auth        │ │
│  │ (Express.js)    │  │ Middleware      │  │ Middleware  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                   Business Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │ CategoryService │  │ SlugGenerator   │  │ Hierarchy   │ │
│  │                 │  │                 │  │ Manager     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    Data Layer                               │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │ CategoryRepository│ │ Database        │  │ Cache       │ │
│  │ (Prisma ORM)    │  │ (MySQL)         │  │ (Redis)     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Backend**: Node.js + Express.js + TypeScript
- **Database**: MySQL con Prisma ORM
- **Cache**: Redis para optimización de consultas
- **Frontend**: React/Next.js para admin dashboard
- **Validation**: Zod para validación de schemas
- **Authentication**: JWT para autenticación de admin

## Components and Interfaces

### 1. Category Entity

```typescript
interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  parent?: Category;
  children?: Category[];
  products?: Product[];
}
```

### 2. CategoryService Interface

```typescript
interface ICategoryService {
  // CRUD Operations
  create(data: CreateCategoryDto): Promise<Category>;
  findAll(options?: FindCategoriesOptions): Promise<PaginatedResult<Category>>;
  findById(id: string): Promise<Category | null>;
  update(id: string, data: UpdateCategoryDto): Promise<Category>;
  delete(id: string): Promise<void>;
  
  // Hierarchy Operations
  getHierarchy(): Promise<CategoryTree[]>;
  getChildren(parentId: string): Promise<Category[]>;
  moveCategory(id: string, newParentId?: string): Promise<void>;
  
  // Utility Operations
  generateSlug(name: string): Promise<string>;
  validateHierarchy(categoryId: string, parentId?: string): Promise<boolean>;
  getProductCount(categoryId: string): Promise<number>;
}
```

### 3. CategoryRepository Interface

```typescript
interface ICategoryRepository {
  create(data: CreateCategoryData): Promise<Category>;
  findMany(options: FindManyOptions): Promise<Category[]>;
  findById(id: string, include?: IncludeOptions): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  update(id: string, data: UpdateCategoryData): Promise<Category>;
  delete(id: string): Promise<void>;
  count(where?: WhereOptions): Promise<number>;
  
  // Hierarchy specific
  findWithChildren(parentId?: string): Promise<Category[]>;
  findAncestors(categoryId: string): Promise<Category[]>;
  findDescendants(categoryId: string): Promise<Category[]>;
}
```

### 4. API Controllers

```typescript
class CategoryController {
  // GET /api/admin/categories
  async getCategories(req: Request, res: Response): Promise<void>;
  
  // GET /api/admin/categories/:id
  async getCategoryById(req: Request, res: Response): Promise<void>;
  
  // POST /api/admin/categories
  async createCategory(req: Request, res: Response): Promise<void>;
  
  // PUT /api/admin/categories/:id
  async updateCategory(req: Request, res: Response): Promise<void>;
  
  // DELETE /api/admin/categories/:id
  async deleteCategory(req: Request, res: Response): Promise<void>;
  
  // GET /api/admin/categories/hierarchy
  async getCategoryHierarchy(req: Request, res: Response): Promise<void>;
  
  // Public endpoints
  // GET /api/categories (for frontend)
  async getPublicCategories(req: Request, res: Response): Promise<void>;
}
```

## Data Models

### Database Schema

```sql
CREATE TABLE categories (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  image VARCHAR(500),
  parent_id VARCHAR(36),
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_parent_id (parent_id),
  INDEX idx_slug (slug),
  INDEX idx_active_sort (is_active, sort_order),
  INDEX idx_name (name),
  
  FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL,
  
  CONSTRAINT chk_name_length CHECK (CHAR_LENGTH(name) >= 2 AND CHAR_LENGTH(name) <= 100),
  CONSTRAINT chk_slug_format CHECK (slug REGEXP '^[a-z0-9-]+$')
);
```

### Prisma Schema

```prisma
model Category {
  id          String   @id @default(uuid())
  name        String   @db.VarChar(100)
  slug        String   @unique @db.VarChar(120)
  description String?  @db.Text
  image       String?  @db.VarChar(500)
  parentId    String?  @map("parent_id") @db.VarChar(36)
  isActive    Boolean  @default(true) @map("is_active")
  sortOrder   Int      @default(0) @map("sort_order")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // Relations
  parent   Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children Category[] @relation("CategoryHierarchy")
  products Product[]
  
  @@index([parentId])
  @@index([slug])
  @@index([isActive, sortOrder])
  @@index([name])
  @@map("categories")
}
```

### DTOs (Data Transfer Objects)

```typescript
// Create Category DTO
interface CreateCategoryDto {
  name: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
}

// Update Category DTO
interface UpdateCategoryDto {
  name?: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive?: boolean;
  sortOrder?: number;
}

// Category Response DTO
interface CategoryResponseDto {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  productCount?: number;
  childrenCount?: number;
  parent?: {
    id: string;
    name: string;
    slug: string;
  };
}

// Category Tree DTO (for hierarchy)
interface CategoryTreeDto {
  id: string;
  name: string;
  slug: string;
  level: number;
  children: CategoryTreeDto[];
}
```

## Error Handling

### Error Types

```typescript
enum CategoryErrorCode {
  CATEGORY_NOT_FOUND = 'CATEGORY_NOT_FOUND',
  DUPLICATE_NAME = 'DUPLICATE_NAME',
  DUPLICATE_SLUG = 'DUPLICATE_SLUG',
  INVALID_PARENT = 'INVALID_PARENT',
  CIRCULAR_REFERENCE = 'CIRCULAR_REFERENCE',
  HAS_PRODUCTS = 'HAS_PRODUCTS',
  HAS_CHILDREN = 'HAS_CHILDREN',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR'
}

class CategoryError extends Error {
  constructor(
    public code: CategoryErrorCode,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'CategoryError';
  }
}
```

### Error Handling Strategy

1. **Validation Errors**: Capturados en middleware de validación
2. **Business Logic Errors**: Manejados en el service layer
3. **Database Errors**: Transformados en errores de dominio
4. **HTTP Errors**: Mapeados a códigos de estado apropiados

```typescript
// Error mapping
const errorToHttpStatus = {
  [CategoryErrorCode.CATEGORY_NOT_FOUND]: 404,
  [CategoryErrorCode.DUPLICATE_NAME]: 409,
  [CategoryErrorCode.DUPLICATE_SLUG]: 409,
  [CategoryErrorCode.INVALID_PARENT]: 400,
  [CategoryErrorCode.CIRCULAR_REFERENCE]: 400,
  [CategoryErrorCode.HAS_PRODUCTS]: 409,
  [CategoryErrorCode.HAS_CHILDREN]: 409,
  [CategoryErrorCode.VALIDATION_ERROR]: 400,
  [CategoryErrorCode.DATABASE_ERROR]: 500
};
```

## Testing Strategy

### 1. Unit Tests

**CategoryService Tests:**
- ✅ Create category with valid data
- ✅ Generate unique slug from name
- ✅ Validate parent-child relationships
- ✅ Prevent circular references
- ✅ Handle duplicate names/slugs
- ✅ Calculate product counts

**CategoryRepository Tests:**
- ✅ CRUD operations
- ✅ Hierarchy queries (ancestors, descendants)
- ✅ Filtering and pagination
- ✅ Database constraints validation

### 2. Integration Tests

**API Endpoint Tests:**
- ✅ Authentication middleware
- ✅ Request validation
- ✅ Response format consistency
- ✅ Error handling and status codes
- ✅ Pagination and filtering

**Database Integration:**
- ✅ Transaction handling
- ✅ Foreign key constraints
- ✅ Index performance
- ✅ Data consistency

### 3. E2E Tests

**Admin Dashboard Flow:**
- ✅ Create category workflow
- ✅ Edit category with hierarchy changes
- ✅ Delete category with validations
- ✅ Bulk operations

**Public Frontend Flow:**
- ✅ Category navigation
- ✅ Breadcrumb functionality
- ✅ Product listing by category

### 4. Performance Tests

**Load Testing:**
- ✅ 1000+ concurrent category requests
- ✅ Hierarchy queries with deep nesting
- ✅ Large dataset pagination
- ✅ Cache effectiveness

## Performance Optimizations

### 1. Database Optimizations

```sql
-- Optimized hierarchy query using CTE
WITH RECURSIVE category_tree AS (
  SELECT id, name, parent_id, 0 as level
  FROM categories 
  WHERE parent_id IS NULL
  
  UNION ALL
  
  SELECT c.id, c.name, c.parent_id, ct.level + 1
  FROM categories c
  INNER JOIN category_tree ct ON c.parent_id = ct.id
)
SELECT * FROM category_tree ORDER BY level, name;
```

### 2. Caching Strategy

```typescript
class CategoryCacheService {
  private readonly CACHE_TTL = 3600; // 1 hour
  
  async getCachedHierarchy(): Promise<CategoryTree[]> {
    const cached = await this.redis.get('categories:hierarchy');
    if (cached) return JSON.parse(cached);
    
    const hierarchy = await this.categoryService.getHierarchy();
    await this.redis.setex('categories:hierarchy', this.CACHE_TTL, JSON.stringify(hierarchy));
    
    return hierarchy;
  }
  
  async invalidateCache(): Promise<void> {
    await this.redis.del('categories:hierarchy');
    await this.redis.del('categories:list');
  }
}
```

### 3. Query Optimizations

- **Eager Loading**: Incluir relaciones necesarias en una sola query
- **Selective Fields**: Solo cargar campos requeridos
- **Batch Operations**: Agrupar operaciones múltiples
- **Connection Pooling**: Optimizar conexiones de base de datos

## Security Considerations

### 1. Authentication & Authorization

```typescript
// Admin-only endpoints
app.use('/api/admin/categories', authenticateAdmin);

// Role-based access
const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### 2. Input Validation

```typescript
const createCategorySchema = z.object({
  name: z.string().min(2).max(100).trim(),
  description: z.string().max(1000).optional(),
  image: z.string().url().optional(),
  parentId: z.string().uuid().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0)
});
```

### 3. SQL Injection Prevention

- Uso de Prisma ORM con prepared statements
- Validación estricta de parámetros
- Sanitización de inputs de usuario

### 4. Rate Limiting

```typescript
const categoryRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many category requests from this IP'
});
```

## Monitoring and Observability

### 1. Metrics to Track

- **Performance Metrics**:
  - API response times (P95, P99)
  - Database query performance
  - Cache hit/miss ratios
  
- **Business Metrics**:
  - Category creation rate
  - Hierarchy depth distribution
  - Most accessed categories

### 2. Logging Strategy

```typescript
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'category-operations.log' })
  ]
});

// Log critical operations
logger.info('Category created', {
  categoryId: category.id,
  name: category.name,
  userId: req.user.id,
  timestamp: new Date().toISOString()
});
```

### 3. Health Checks

```typescript
app.get('/health/categories', async (req, res) => {
  try {
    await categoryRepository.count();
    res.status(200).json({ status: 'healthy', service: 'categories' });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});
```