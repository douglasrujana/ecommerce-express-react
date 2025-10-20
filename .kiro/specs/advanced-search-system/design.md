# Design Document - Advanced Search System

## Overview

El Advanced Search System implementa un motor de búsqueda de alta performance utilizando estructuras de datos avanzadas y algoritmos optimizados. El sistema está diseñado para manejar millones de productos con tiempos de respuesta sub-100ms, proporcionando una experiencia de búsqueda superior.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    A[Frontend Search Input] --> B[Search API Controller]
    B --> C[Search Service Layer]
    C --> D[Trie Search Engine]
    C --> E[LRU Cache System]
    C --> F[Scoring Algorithm]
    D --> G[Product Index]
    E --> H[Cache Storage]
    F --> I[Relevance Calculator]
    
    subgraph "Core Algorithms"
        D
        E
        F
    end
    
    subgraph "Data Layer"
        G
        H
        I
    end
```

### Component Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Search API
    participant S as Search Service
    participant T as Trie Engine
    participant C as Cache
    participant DB as Database
    
    U->>API: Search Query
    API->>S: Process Search
    S->>C: Check Cache
    alt Cache Hit
        C->>S: Return Cached Results
    else Cache Miss
        S->>T: Execute Search
        T->>DB: Query Products
        DB->>T: Return Matches
        T->>S: Scored Results
        S->>C: Store in Cache
    end
    S->>API: Search Results
    API->>U: JSON Response
```

## Components and Interfaces

### 1. Trie Search Engine

**Location:** `server/src/shared/algorithms/TrieSearchEngine.ts`

**Purpose:** Ultra-fast text search using Trie data structure with advanced features.

**Key Features:**
- O(m) search complexity where m = query length
- Prefix matching for autocomplete
- Fuzzy search with Levenshtein distance
- TF-IDF scoring for relevance ranking
- Memory-optimized with Map structures

**Interface:**
```typescript
interface ITrieSearchEngine {
  insert(term: string, productId: string, weight?: number): void;
  search(query: string, options?: SearchOptions): SearchResult[];
  autocomplete(prefix: string, limit?: number): string[];
  fuzzySearch(query: string, maxDistance?: number): SearchResult[];
  getStats(): TrieStats;
}

interface SearchOptions {
  maxResults?: number;
  fuzzyTolerance?: number;
  includeScore?: boolean;
  fieldWeights?: FieldWeights;
}

interface SearchResult {
  productId: string;
  term: string;
  score: number;
  matchType: 'exact' | 'prefix' | 'fuzzy';
  field: 'name' | 'description' | 'category' | 'brand';
}
```

**Algorithm Details:**

1. **Trie Construction:**
   - Each node contains a Map<char, TrieNode>
   - Leaf nodes store product references and frequencies
   - Path compression for memory optimization

2. **Search Algorithm:**
   ```
   ALGORITHM: TrieSearch
   INPUT: query string, options
   OUTPUT: ranked search results
   
   1. Normalize query (lowercase, trim)
   2. Traverse trie following query characters
   3. Collect all products at matching nodes
   4. Apply fuzzy matching if no exact matches
   5. Calculate relevance scores
   6. Sort by score descending
   7. Return top N results
   ```

3. **Fuzzy Search Implementation:**
   - Uses Levenshtein distance algorithm
   - Dynamic programming approach: O(n*m)
   - Configurable distance threshold (default: 2)

### 2. LRU Cache System

**Location:** `server/src/shared/algorithms/LRUCache.ts`

**Purpose:** High-performance caching with intelligent eviction policies.

**Key Features:**
- O(1) get/put/delete operations
- Doubly linked list + HashMap implementation
- TTL (Time To Live) support
- Memory-aware eviction policies
- Detailed performance statistics

**Interface:**
```typescript
interface ILRUCache<T> {
  get(key: string): T | null;
  put(key: string, value: T, ttl?: number): void;
  delete(key: string): boolean;
  clear(): void;
  getStats(): CacheStats;
  evictExpired(): number;
}

interface CacheStats {
  size: number;
  maxSize: number;
  hitRate: number;
  missRate: number;
  memoryUsage: number;
  evictions: number;
}
```

**Algorithm Details:**

1. **LRU Implementation:**
   ```
   ALGORITHM: LRU Cache Operations
   
   GET(key):
   1. Check if key exists in hashmap
   2. If exists, move node to head of list
   3. Return value
   4. If not exists, return null
   
   PUT(key, value):
   1. If key exists, update value and move to head
   2. If not exists, create new node at head
   3. If cache full, remove tail node
   4. Update hashmap accordingly
   ```

2. **TTL Management:**
   - Background cleanup every 60 seconds
   - Lazy expiration on access
   - Configurable TTL per item

### 3. Scoring Algorithm

**Purpose:** Calculate relevance scores for search results.

**Scoring Factors:**
1. **Exact Match Bonus:** +100 points
2. **Field Weight:** Title (1.0), Description (0.7), Category (0.5)
3. **Position Weight:** Earlier matches get higher scores
4. **Frequency Weight:** More frequent terms get bonus
5. **Product Popularity:** Based on view/purchase history

**Algorithm:**
```typescript
function calculateScore(match: Match, product: Product): number {
  let score = 0;
  
  // Base score from match type
  if (match.type === 'exact') score += 100;
  else if (match.type === 'prefix') score += 75;
  else if (match.type === 'fuzzy') score += 50;
  
  // Field weight multiplier
  score *= getFieldWeight(match.field);
  
  // Position bonus (earlier = better)
  score += Math.max(0, 50 - match.position);
  
  // Frequency bonus
  score += Math.log(match.frequency + 1) * 10;
  
  // Product popularity bonus
  score += product.popularity * 0.1;
  
  return score;
}
```

### 4. Search Service Layer

**Location:** `server/src/features/search/search.service.ts`

**Purpose:** Orchestrate search operations and manage caching.

**Key Responsibilities:**
- Coordinate between Trie engine and cache
- Handle search request preprocessing
- Manage result post-processing
- Implement search analytics

**Interface:**
```typescript
interface ISearchService {
  search(query: string, options?: SearchOptions): Promise<SearchResponse>;
  autocomplete(prefix: string, limit?: number): Promise<string[]>;
  indexProduct(product: Product): Promise<void>;
  removeProduct(productId: string): Promise<void>;
  getSearchStats(): Promise<SearchStats>;
}
```

## Data Models

### Search Index Structure

```typescript
interface ProductIndex {
  productId: string;
  searchableFields: {
    name: string;
    description: string;
    category: string;
    brand: string;
    tags: string[];
  };
  metadata: {
    popularity: number;
    lastUpdated: Date;
    searchCount: number;
  };
}
```

### Cache Key Strategy

```typescript
// Cache key patterns
const CACHE_KEYS = {
  SEARCH: (query: string, filters: string) => `search:${query}:${filters}`,
  AUTOCOMPLETE: (prefix: string) => `autocomplete:${prefix}`,
  PRODUCT: (id: string) => `product:${id}`,
  STATS: () => 'search:stats'
};
```

## Error Handling

### Error Types and Responses

1. **Invalid Query Error**
   - Status: 400 Bad Request
   - Response: `{ error: "Invalid search query", code: "INVALID_QUERY" }`

2. **Search Timeout Error**
   - Status: 408 Request Timeout
   - Response: `{ error: "Search timeout", code: "SEARCH_TIMEOUT" }`

3. **Index Unavailable Error**
   - Status: 503 Service Unavailable
   - Response: `{ error: "Search index unavailable", code: "INDEX_UNAVAILABLE" }`

### Fallback Strategies

1. **Cache Failure:** Fall back to direct Trie search
2. **Trie Failure:** Fall back to database LIKE queries
3. **Timeout:** Return partial results with warning
4. **Memory Pressure:** Trigger cache cleanup and retry

## Testing Strategy

### Unit Tests

1. **Trie Engine Tests:**
   - Insert/search operations
   - Fuzzy search accuracy
   - Performance benchmarks
   - Memory usage validation

2. **Cache Tests:**
   - LRU eviction correctness
   - TTL expiration handling
   - Concurrent access safety
   - Memory leak detection

3. **Scoring Tests:**
   - Relevance calculation accuracy
   - Edge case handling
   - Performance under load

### Integration Tests

1. **End-to-End Search Flow:**
   - Query processing pipeline
   - Cache integration
   - Error handling paths

2. **Performance Tests:**
   - Load testing with 1M+ products
   - Concurrent user simulation
   - Memory usage under stress
   - Response time validation

### Performance Benchmarks

**Target Metrics:**
- Search Response Time: <100ms (95th percentile)
- Autocomplete Response: <50ms (95th percentile)
- Index Update Time: <1s per product
- Memory Usage: <512MB for 1M products
- Cache Hit Rate: >80% for common queries

**Test Scenarios:**
1. Single character autocomplete
2. Complex multi-word searches
3. Fuzzy search with typos
4. High-frequency concurrent searches
5. Large result set handling

## Deployment Considerations

### Memory Requirements
- Base memory: 256MB
- Per 100K products: +50MB
- Cache overhead: 20% of indexed data
- Recommended: 1GB for 1M products

### CPU Requirements
- Search operations: CPU intensive
- Indexing: I/O and CPU intensive
- Recommended: 2+ CPU cores

### Monitoring Points
- Search response times
- Cache hit rates
- Memory usage trends
- Error rates by query type
- Popular search terms

This design provides a robust, scalable, and high-performance search system that meets all the requirements while maintaining clean architecture principles and optimal performance characteristics.