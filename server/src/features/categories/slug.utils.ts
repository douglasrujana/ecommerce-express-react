/**
 * SLUG GENERATION AND VALIDATION UTILITIES
 * 
 * Utilidades especializadas para generación y validación de slugs.
 * Maneja la conversión de nombres a URLs amigables y validaciones.
 */

import {
  CATEGORY_PATTERNS,
  CategoryErrorFactory,
} from './index.js';

// Constantes locales para evitar dependencias circulares
const MAX_SLUG_LENGTH = 100;

// ============================================================================
// SLUG GENERATION UTILITIES
// ============================================================================

/**
 * Configuración para generación de slugs
 */
export interface SlugGenerationOptions {
  /** Longitud máxima del slug */
  maxLength?: number;
  /** Permitir números en el slug */
  allowNumbers?: boolean;
  /** Separador a usar (por defecto: '-') */
  separator?: string;
  /** Convertir a minúsculas */
  lowercase?: boolean;
  /** Remover acentos y caracteres especiales */
  removeAccents?: boolean;
}

/**
 * Opciones por defecto para generación de slugs
 */
const DEFAULT_SLUG_OPTIONS: Required<SlugGenerationOptions> = {
  maxLength: MAX_SLUG_LENGTH,
  allowNumbers: true,
  separator: '-',
  lowercase: true,
  removeAccents: true,
};

/**
 * Generar slug básico a partir de texto
 */
export function generateSlug(text: string, options: SlugGenerationOptions = {}): string {
  const opts = { ...DEFAULT_SLUG_OPTIONS, ...options };
  
  if (!text || typeof text !== 'string') {
    throw CategoryErrorFactory.invalidName(text, 'Text is required for slug generation');
  }

  let slug = text.trim();

  // Remover acentos y caracteres especiales
  if (opts.removeAccents) {
    slug = removeAccents(slug);
  }

  // Convertir a minúsculas
  if (opts.lowercase) {
    slug = slug.toLowerCase();
  }

  // Reemplazar espacios y caracteres especiales
  slug = slug
    .replace(/[^\w\s-]/g, '') // Remover caracteres especiales
    .replace(/[\s_]+/g, opts.separator) // Reemplazar espacios con separador
    .replace(new RegExp(`${opts.separator}+`, 'g'), opts.separator); // Múltiples separadores a uno

  // Remover números si no están permitidos
  if (!opts.allowNumbers) {
    slug = slug.replace(/\d/g, '');
  }

  // Remover separadores al inicio y final
  slug = slug.replace(new RegExp(`^${opts.separator}+|${opts.separator}+$`, 'g'), '');

  // Limitar longitud
  if (slug.length > opts.maxLength) {
    slug = slug.substring(0, opts.maxLength);
    // Asegurar que no termine con separador después del corte
    slug = slug.replace(new RegExp(`${opts.separator}+$`), '');
  }

  // Validar que el slug resultante no esté vacío
  if (!slug) {
    throw CategoryErrorFactory.invalidSlug('', 'Generated slug is empty');
  }

  return slug;
}

/**
 * Generar slug único verificando duplicados
 */
export async function generateUniqueSlug(
  text: string,
  checkExists: (slug: string) => Promise<boolean>,
  options: SlugGenerationOptions = {}
): Promise<string> {
  const baseSlug = generateSlug(text, options);
  
  // Validar formato del slug base
  if (!isValidSlugFormat(baseSlug)) {
    throw CategoryErrorFactory.invalidSlug(baseSlug, 'Generated slug has invalid format');
  }

  // Verificar si el slug base está disponible
  if (!(await checkExists(baseSlug))) {
    return baseSlug;
  }

  // Generar variaciones con números
  let counter = 1;
  let uniqueSlug: string;
  const maxAttempts = 1000;

  do {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
    
    // Prevenir bucles infinitos
    if (counter > maxAttempts) {
      throw new Error(`Unable to generate unique slug after ${maxAttempts} attempts`);
    }
  } while (await checkExists(uniqueSlug));

  return uniqueSlug;
}

/**
 * Generar múltiples variaciones de slug
 */
export function generateSlugVariations(text: string, count: number = 5): string[] {
  const baseSlug = generateSlug(text);
  const variations: string[] = [baseSlug];

  // Variaciones con números
  for (let i = 1; i < count; i++) {
    variations.push(`${baseSlug}-${i}`);
  }

  // Variaciones con palabras alternativas
  const words = text.trim().split(/\s+/);
  if (words.length > 1) {
    // Usar solo las primeras palabras
    const shortSlug = generateSlug(words.slice(0, Math.ceil(words.length / 2)).join(' '));
    variations.push(shortSlug);
    
    // Usar solo las últimas palabras
    const endSlug = generateSlug(words.slice(Math.floor(words.length / 2)).join(' '));
    variations.push(endSlug);
  }

  // Remover duplicados y retornar
  return [...new Set(variations)].slice(0, count);
}

// ============================================================================
// SLUG VALIDATION UTILITIES
// ============================================================================

/**
 * Validar formato de slug
 */
export function isValidSlugFormat(slug: string): boolean {
  if (!slug || typeof slug !== 'string') {
    return false;
  }

  // Verificar longitud
  if (slug.length > MAX_SLUG_LENGTH) {
    return false;
  }

  // Verificar patrón
  if (!CATEGORY_PATTERNS.SLUG_PATTERN.test(slug)) {
    return false;
  }

  // Verificar palabras reservadas
  if (CATEGORY_PATTERNS.RESERVED_SLUGS.includes(slug.toLowerCase())) {
    return false;
  }

  return true;
}

/**
 * Validar slug con detalles del error
 */
export function validateSlugWithDetails(slug: string): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!slug || typeof slug !== 'string') {
    errors.push('Slug is required and must be a string');
    return { isValid: false, errors };
  }

  if (slug.length > MAX_SLUG_LENGTH) {
    errors.push(`Slug cannot exceed ${MAX_SLUG_LENGTH} characters`);
  }

  if (!CATEGORY_PATTERNS.SLUG_PATTERN.test(slug)) {
    errors.push('Slug can only contain lowercase letters, numbers, and hyphens');
  }

  if (slug.startsWith('-') || slug.endsWith('-')) {
    errors.push('Slug cannot start or end with a hyphen');
  }

  if (slug.includes('--')) {
    errors.push('Slug cannot contain consecutive hyphens');
  }

  if (CATEGORY_PATTERNS.RESERVED_SLUGS.includes(slug.toLowerCase())) {
    errors.push(`"${slug}" is a reserved slug and cannot be used`);
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Sugerir correcciones para slug inválido
 */
export function suggestSlugCorrections(invalidSlug: string): string[] {
  const suggestions: string[] = [];

  try {
    // Intentar generar slug válido
    const correctedSlug = generateSlug(invalidSlug);
    suggestions.push(correctedSlug);

    // Generar variaciones
    const variations = generateSlugVariations(invalidSlug, 3);
    suggestions.push(...variations);

  } catch (error) {
    // Si no se puede generar, sugerir alternativas básicas
    const cleaned = invalidSlug
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (cleaned) {
      suggestions.push(cleaned);
      suggestions.push(`${cleaned}-1`);
      suggestions.push(`category-${cleaned}`);
    }
  }

  // Remover duplicados y slugs inválidos
  return [...new Set(suggestions)]
    .filter(slug => slug && isValidSlugFormat(slug))
    .slice(0, 5);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Remover acentos y caracteres especiales
 */
function removeAccents(text: string): string {
  const accentsMap: Record<string, string> = {
    'á': 'a', 'à': 'a', 'ä': 'a', 'â': 'a', 'ā': 'a', 'ã': 'a',
    'é': 'e', 'è': 'e', 'ë': 'e', 'ê': 'e', 'ē': 'e',
    'í': 'i', 'ì': 'i', 'ï': 'i', 'î': 'i', 'ī': 'i',
    'ó': 'o', 'ò': 'o', 'ö': 'o', 'ô': 'o', 'ō': 'o', 'õ': 'o',
    'ú': 'u', 'ù': 'u', 'ü': 'u', 'û': 'u', 'ū': 'u',
    'ñ': 'n', 'ç': 'c',
    'Á': 'A', 'À': 'A', 'Ä': 'A', 'Â': 'A', 'Ā': 'A', 'Ã': 'A',
    'É': 'E', 'È': 'E', 'Ë': 'E', 'Ê': 'E', 'Ē': 'E',
    'Í': 'I', 'Ì': 'I', 'Ï': 'I', 'Î': 'I', 'Ī': 'I',
    'Ó': 'O', 'Ò': 'O', 'Ö': 'O', 'Ô': 'O', 'Ō': 'O', 'Õ': 'O',
    'Ú': 'U', 'Ù': 'U', 'Ü': 'U', 'Û': 'U', 'Ū': 'U',
    'Ñ': 'N', 'Ç': 'C'
  };

  return text.replace(/[áàäâāãéèëêēíìïîīóòöôōõúùüûūñçÁÀÄÂĀÃÉÈËÊĒÍÌÏÎĪÓÒÖÔŌÕÚÙÜÛŪÑÇ]/g, 
    (match) => accentsMap[match] || match
  );
}

/**
 * Normalizar texto para slug
 */
export function normalizeTextForSlug(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ') // Normalizar espacios
    .replace(/[^\w\s-]/g, '') // Remover caracteres especiales
    .toLowerCase();
}

/**
 * Extraer palabras clave para slug
 */
export function extractKeywordsForSlug(text: string, maxWords: number = 3): string {
  const words = normalizeTextForSlug(text)
    .split(/\s+/)
    .filter(word => word.length > 2) // Filtrar palabras muy cortas
    .slice(0, maxWords); // Limitar número de palabras

  return words.join('-');
}

/**
 * Verificar si un slug es similar a otro
 */
export function areSlugsimilar(slug1: string, slug2: string, threshold: number = 0.8): boolean {
  if (!slug1 || !slug2) return false;
  
  // Calcular similitud usando distancia de Levenshtein simplificada
  const longer = slug1.length > slug2.length ? slug1 : slug2;
  const shorter = slug1.length > slug2.length ? slug2 : slug1;
  
  if (longer.length === 0) return true;
  
  const distance = levenshteinDistance(longer, shorter);
  const similarity = (longer.length - distance) / longer.length;
  
  return similarity >= threshold;
}

/**
 * Calcular distancia de Levenshtein entre dos strings
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

// ============================================================================
// SLUG ANALYTICS
// ============================================================================

/**
 * Analizar calidad de un slug
 */
export interface SlugQualityAnalysis {
  score: number; // 0-100
  factors: {
    length: { score: number; message: string };
    readability: { score: number; message: string };
    seo: { score: number; message: string };
    uniqueness: { score: number; message: string };
  };
  suggestions: string[];
}

/**
 * Analizar calidad de slug
 */
export function analyzeSlugQuality(slug: string, context?: { 
  existingSlugs?: string[];
  targetKeywords?: string[];
}): SlugQualityAnalysis {
  const analysis: SlugQualityAnalysis = {
    score: 0,
    factors: {
      length: { score: 0, message: '' },
      readability: { score: 0, message: '' },
      seo: { score: 0, message: '' },
      uniqueness: { score: 0, message: '' },
    },
    suggestions: [],
  };

  // Analizar longitud
  if (slug.length <= 20) {
    analysis.factors.length = { score: 100, message: 'Optimal length' };
  } else if (slug.length <= 40) {
    analysis.factors.length = { score: 80, message: 'Good length' };
  } else if (slug.length <= 60) {
    analysis.factors.length = { score: 60, message: 'Acceptable length' };
  } else {
    analysis.factors.length = { score: 30, message: 'Too long, consider shortening' };
    analysis.suggestions.push('Consider using fewer or shorter words');
  }

  // Analizar legibilidad
  const wordCount = slug.split('-').length;
  const hasNumbers = /\d/.test(slug);
  
  if (wordCount <= 3 && !hasNumbers) {
    analysis.factors.readability = { score: 100, message: 'Very readable' };
  } else if (wordCount <= 5) {
    analysis.factors.readability = { score: 80, message: 'Good readability' };
  } else {
    analysis.factors.readability = { score: 50, message: 'Could be more readable' };
    analysis.suggestions.push('Consider using fewer words');
  }

  // Analizar SEO
  let seoScore = 80; // Base score
  if (context?.targetKeywords) {
    const hasKeywords = context.targetKeywords.some(keyword => 
      slug.includes(keyword.toLowerCase().replace(/\s+/g, '-'))
    );
    if (hasKeywords) {
      seoScore = 100;
      analysis.factors.seo = { score: seoScore, message: 'Contains target keywords' };
    } else {
      seoScore = 60;
      analysis.factors.seo = { score: seoScore, message: 'Missing target keywords' };
      analysis.suggestions.push('Consider including relevant keywords');
    }
  } else {
    analysis.factors.seo = { score: seoScore, message: 'No keywords provided for analysis' };
  }

  // Analizar unicidad
  if (context?.existingSlugs) {
    const similarSlugs = context.existingSlugs.filter(existingSlug => 
      areSlugsimilar(slug, existingSlug, 0.7)
    );
    
    if (similarSlugs.length === 0) {
      analysis.factors.uniqueness = { score: 100, message: 'Unique slug' };
    } else {
      analysis.factors.uniqueness = { score: 50, message: `Similar to ${similarSlugs.length} existing slugs` };
      analysis.suggestions.push('Consider making the slug more distinctive');
    }
  } else {
    analysis.factors.uniqueness = { score: 90, message: 'No existing slugs provided for comparison' };
  }

  // Calcular score total
  const scores = Object.values(analysis.factors).map(f => f.score);
  analysis.score = Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);

  return analysis;
}