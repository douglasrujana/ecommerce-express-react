/**
 * DOMAIN EVENT SYSTEM - Domain Layer
 * 
 * PROPÓSITO:
 * - Sistema de eventos de dominio para desacoplamiento
 * - Implementa el patrón Observer para comunicación entre bounded contexts
 * - Permite auditoría y tracking de cambios de dominio
 * - Base para Event Sourcing y CQRS
 * 
 * PATRONES APLICADOS:
 * - Domain Event Pattern (DDD)
 * - Observer Pattern
 * - Publisher-Subscriber Pattern
 * - Mediator Pattern
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja eventos de dominio
 * - Open/Closed: Extensible para nuevos tipos de eventos
 * - Dependency Inversion: Depende de abstracciones, no implementaciones
 */

import { UniqueEntityID } from './Entity.js';

/**
 * BASE DOMAIN EVENT
 * 
 * Clase base para todos los eventos de dominio
 * Garantiza estructura consistente y trazabilidad
 */
export abstract class DomainEvent {
  public readonly occurredAt: Date;
  public readonly eventId: UniqueEntityID;
  public readonly aggregateId: string;
  public readonly eventVersion: number;

  constructor(aggregateId: string, eventVersion: number = 1) {
    this.occurredAt = new Date();
    this.eventId = new UniqueEntityID();
    this.aggregateId = aggregateId;
    this.eventVersion = eventVersion;
  }

  /**
   * EVENT TYPE IDENTIFICATION
   * 
   * Cada evento debe tener un tipo único para el dispatcher
   */
  public abstract getEventType(): string;

  /**
   * EVENT PAYLOAD
   * 
   * Datos específicos del evento
   */
  public abstract getEventData(): any;
}

/**
 * DOMAIN EVENT HANDLER INTERFACE
 * 
 * Contrato para todos los manejadores de eventos
 * Implementa el patrón Strategy para diferentes tipos de manejo
 */
export interface IDomainEventHandler<T extends DomainEvent> {
  handle(event: T): Promise<void>;
}

/**
 * DOMAIN EVENT DISPATCHER
 * 
 * Dispatcher centralizado para eventos de dominio
 * Implementa el patrón Mediator para desacoplamiento
 */
export class DomainEventDispatcher {
  private static instance: DomainEventDispatcher;
  private handlers: Map<string, IDomainEventHandler<any>[]> = new Map();
  private eventQueue: DomainEvent[] = [];
  private isDispatching = false;

  private constructor() {}

  /**
   * SINGLETON PATTERN
   * 
   * Garantiza una única instancia del dispatcher
   */
  public static getInstance(): DomainEventDispatcher {
    if (!DomainEventDispatcher.instance) {
      DomainEventDispatcher.instance = new DomainEventDispatcher();
    }
    return DomainEventDispatcher.instance;
  }

  /**
   * REGISTER HANDLER
   * 
   * Registra un manejador para un tipo específico de evento
   * Permite múltiples handlers por evento (Observer Pattern)
   */
  public register<T extends DomainEvent>(
    eventType: string,
    handler: IDomainEventHandler<T>
  ): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  /**
   * DISPATCH EVENT
   * 
   * Despacha un evento a todos sus handlers registrados
   * Implementa queue para evitar problemas de concurrencia
   */
  public async dispatch(event: DomainEvent): Promise<void> {
    this.eventQueue.push(event);
    
    if (!this.isDispatching) {
      await this.processQueue();
    }
  }

  /**
   * PROCESS QUEUE ALGORITHM
   * 
   * Algoritmo optimizado para procesar eventos en orden
   * Maneja errores sin afectar otros eventos
   */
  private async processQueue(): Promise<void> {
    this.isDispatching = true;

    while (this.eventQueue.length > 0) {
      const event = this.eventQueue.shift()!;
      const eventType = event.getEventType();
      const handlers = this.handlers.get(eventType) || [];

      // Ejecutar handlers en paralelo para mejor performance
      const promises = handlers.map(async (handler) => {
        try {
          await handler.handle(event);
        } catch (error) {
          console.error(`Error handling event ${eventType}:`, error);
          // En producción, enviar a sistema de logging
        }
      });

      await Promise.allSettled(promises);
    }

    this.isDispatching = false;
  }

  /**
   * CLEAR HANDLERS
   * 
   * Útil para testing y cleanup
   */
  public clearHandlers(): void {
    this.handlers.clear();
  }
}

/**
 * DOMAIN EVENT PUBLISHER
 * 
 * Utility class para publicar eventos desde entidades
 * Simplifica el uso del dispatcher
 */
export class DomainEventPublisher {
  private static dispatcher = DomainEventDispatcher.getInstance();

  public static async publish(event: DomainEvent): Promise<void> {
    await this.dispatcher.dispatch(event);
  }

  public static register<T extends DomainEvent>(
    eventType: string,
    handler: IDomainEventHandler<T>
  ): void {
    this.dispatcher.register(eventType, handler);
  }
}

/**
 * EXAMPLE DOMAIN EVENTS
 * 
 * Ejemplos de eventos específicos del dominio de e-commerce
 */

export class ProductCreatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly productData: {
      name: string;
      price: number;
      categoryId: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductCreated';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.productData,
      occurredAt: this.occurredAt
    };
  }
}

export class OrderPlacedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly orderData: {
      userId: string;
      total: number;
      items: any[];
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'OrderPlaced';
  }

  public getEventData(): any {
    return {
      orderId: this.aggregateId,
      ...this.orderData,
      occurredAt: this.occurredAt
    };
  }
}