/**
 * BASE USE CASE - Application Layer
 * 
 * PROPÓSITO:
 * - Clase base para todos los casos de uso de la aplicación
 * - Implementa el patrón Command para encapsular operaciones
 * - Manejo consistente de errores y validaciones
 * - Base para logging y auditoría
 * 
 * PATRONES APLICADOS:
 * - Use Case Pattern (Clean Architecture)
 * - Command Pattern
 * - Template Method Pattern
 * - Result Pattern (para manejo de errores)
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo ejecuta un caso de uso específico
 * - Open/Closed: Extensible para nuevos casos de uso
 * - Dependency Inversion: Depende de abstracciones
 */

/**
 * RESULT PATTERN
 * 
 * Patrón para manejo de errores sin excepciones
 * Inspirado en Rust y otros lenguajes funcionales
 */
export class Result<T, E = Error> {
  private constructor(
    private readonly _isSuccess: boolean,
    private readonly _value?: T,
    private readonly _error?: E
  ) {}

  public static success<T>(value: T): Result<T> {
    return new Result<T>(true, value);
  }

  public static failure<E>(error: E): Result<never, E> {
    return new Result<never, E>(false, undefined, error);
  }

  public isSuccess(): boolean {
    return this._isSuccess;
  }

  public isFailure(): boolean {
    return !this._isSuccess;
  }

  public getValue(): T {
    if (!this._isSuccess) {
      throw new Error('Cannot get value from failed result');
    }
    return this._value!;
  }

  public getError(): E {
    if (this._isSuccess) {
      throw new Error('Cannot get error from successful result');
    }
    return this._error!;
  }

  /**
   * MONADIC OPERATIONS
   * 
   * Operaciones funcionales para composición de resultados
   */
  public map<U>(fn: (value: T) => U): Result<U, E> {
    if (this.isFailure()) {
      return Result.failure(this._error!);
    }
    try {
      return Result.success(fn(this._value!));
    } catch (error) {
      return Result.failure(error as E);
    }
  }

  public flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    if (this.isFailure()) {
      return Result.failure(this._error!);
    }
    return fn(this._value!);
  }
}

/**
 * USE CASE ERROR TYPES
 * 
 * Tipos específicos de errores para casos de uso
 */
export abstract class UseCaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends UseCaseError {}
export class NotFoundError extends UseCaseError {}
export class UnauthorizedError extends UseCaseError {}
export class ConflictError extends UseCaseError {}
export class InternalError extends UseCaseError {}

/**
 * BASE USE CASE INTERFACE
 * 
 * Contrato para todos los casos de uso
 */
export interface IUseCase<TRequest, TResponse> {
  execute(request: TRequest): Promise<Result<TResponse, UseCaseError>>;
}

/**
 * ABSTRACT USE CASE
 * 
 * Implementación base con template method pattern
 */
export abstract class UseCase<TRequest, TResponse> implements IUseCase<TRequest, TResponse> {
  
  /**
   * MAIN EXECUTION METHOD
   * 
   * Template method que define el flujo de ejecución
   */
  public async execute(request: TRequest): Promise<Result<TResponse, UseCaseError>> {
    try {
      // 1. Validar entrada
      const validationResult = await this.validateRequest(request);
      if (validationResult.isFailure()) {
        return Result.failure(validationResult.getError());
      }

      // 2. Ejecutar lógica de negocio
      const result = await this.executeImpl(request);
      
      // 3. Post-procesamiento (logging, eventos, etc.)
      if (result.isSuccess()) {
        await this.onSuccess(request, result.getValue());
      } else {
        await this.onFailure(request, result.getError());
      }

      return result;

    } catch (error) {
      const useCaseError = new InternalError(`Unexpected error: ${error}`);
      await this.onFailure(request, useCaseError);
      return Result.failure(useCaseError);
    }
  }

  /**
   * ABSTRACT METHODS
   * 
   * Cada caso de uso debe implementar estos métodos
   */
  protected abstract executeImpl(request: TRequest): Promise<Result<TResponse, UseCaseError>>;

  /**
   * VALIDATION TEMPLATE METHOD
   * 
   * Por defecto no valida, pero puede ser sobrescrito
   */
  protected async validateRequest(request: TRequest): Promise<Result<void, ValidationError>> {
    return Result.success(undefined);
  }

  /**
   * LIFECYCLE HOOKS
   * 
   * Métodos opcionales para logging, eventos, etc.
   */
  protected async onSuccess(request: TRequest, response: TResponse): Promise<void> {
    // Override en subclases si es necesario
  }

  protected async onFailure(request: TRequest, error: UseCaseError): Promise<void> {
    // Override en subclases si es necesario
    console.error(`Use case failed: ${this.constructor.name}`, error);
  }
}

/**
 * USE CASE FACTORY
 * 
 * Factory pattern para crear casos de uso con dependencias
 */
export interface IUseCaseFactory {
  create<T extends IUseCase<any, any>>(useCaseClass: new (...args: any[]) => T): T;
}

/**
 * DEPENDENCY INJECTION CONTAINER
 * 
 * Container simple para inyección de dependencias
 */
export class DIContainer {
  private static instance: DIContainer;
  private dependencies: Map<string, any> = new Map();
  private singletons: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  /**
   * REGISTER DEPENDENCY
   * 
   * Registra una dependencia en el container
   */
  public register<T>(token: string, factory: () => T, singleton: boolean = false): void {
    this.dependencies.set(token, { factory, singleton });
  }

  /**
   * RESOLVE DEPENDENCY
   * 
   * Resuelve una dependencia del container
   */
  public resolve<T>(token: string): T {
    const dependency = this.dependencies.get(token);
    
    if (!dependency) {
      throw new Error(`Dependency not found: ${token}`);
    }

    if (dependency.singleton) {
      if (!this.singletons.has(token)) {
        this.singletons.set(token, dependency.factory());
      }
      return this.singletons.get(token);
    }

    return dependency.factory();
  }

  /**
   * CLEAR CONTAINER
   * 
   * Útil para testing
   */
  public clear(): void {
    this.dependencies.clear();
    this.singletons.clear();
  }
}

/**
 * USE CASE DECORATORS
 * 
 * Decoradores para funcionalidad cross-cutting
 */

/**
 * LOGGING DECORATOR
 */
export function LogExecution(target: any, propertyName: string, descriptor: PropertyDescriptor) {
  const method = descriptor.value;

  descriptor.value = async function (...args: any[]) {
    const start = Date.now();
    console.log(`Executing ${target.constructor.name}.${propertyName}`);
    
    try {
      const result = await method.apply(this, args);
      const duration = Date.now() - start;
      console.log(`${target.constructor.name}.${propertyName} completed in ${duration}ms`);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`${target.constructor.name}.${propertyName} failed after ${duration}ms:`, error);
      throw error;
    }
  };
}

/**
 * CACHING DECORATOR
 */
export function Cache(ttl: number = 300000) { // 5 minutes default
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    const cache = new Map<string, { value: any; expiry: number }>();

    descriptor.value = async function (...args: any[]) {
      const key = JSON.stringify(args);
      const cached = cache.get(key);

      if (cached && cached.expiry > Date.now()) {
        return cached.value;
      }

      const result = await method.apply(this, args);
      cache.set(key, { value: result, expiry: Date.now() + ttl });
      
      return result;
    };
  };
}