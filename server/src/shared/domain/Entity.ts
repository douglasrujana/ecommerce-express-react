/**
 * BASE ENTITY - Domain Layer
 * 
 * PROPÓSITO:
 * - Clase base para todas las entidades del dominio
 * - Implementa identidad única y equality
 * - Manejo de eventos de dominio
 * - Inmutabilidad y encapsulación
 * 
 * PATRONES APLICADOS:
 * - Domain Driven Design (DDD)
 * - Entity Pattern
 * - Observer Pattern (para eventos)
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja identidad y eventos
 * - Open/Closed: Extensible para nuevas entidades
 * - Liskov Substitution: Todas las entidades son intercambiables
 */

import { DomainEvent } from './DomainEvent.js';

export abstract class Entity<T> {
  protected readonly _id: T;
  private _domainEvents: DomainEvent[] = [];

  constructor(id: T) {
    this._id = id;
  }

  /**
   * IDENTITY COMPARISON
   * 
   * Dos entidades son iguales si tienen el mismo ID
   * Implementa el concepto de identidad de DDD
   */
  public equals(object?: Entity<T>): boolean {
    if (object === null || object === undefined) {
      return false;
    }

    if (this === object) {
      return true;
    }

    if (!(object instanceof Entity)) {
      return false;
    }

    return this._id === object._id;
  }

  /**
   * DOMAIN EVENTS MANAGEMENT
   * 
   * Permite a las entidades publicar eventos de dominio
   * Implementa el patrón Observer para desacoplamiento
   */
  public addDomainEvent(domainEvent: DomainEvent): void {
    this._domainEvents.push(domainEvent);
  }

  public clearEvents(): void {
    this._domainEvents.splice(0, this._domainEvents.length);
  }

  public getDomainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  /**
   * GETTERS
   */
  get id(): T {
    return this._id;
  }
}

/**
 * UNIQUE ENTITY ID
 * 
 * Value Object para IDs únicos
 * Garantiza que cada entidad tenga un identificador válido
 */
export class UniqueEntityID {
  private value: string;

  constructor(id?: string) {
    this.value = id || this.generateUniqueId();
  }

  private generateUniqueId(): string {
    // Algoritmo optimizado para generar IDs únicos
    // Combina timestamp + random + counter para evitar colisiones
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 9);
    const counter = UniqueEntityID.counter.toString(36);
    
    UniqueEntityID.counter++;
    
    return `${timestamp}-${random}-${counter}`;
  }

  private static counter = 0;

  public equals(id?: UniqueEntityID): boolean {
    if (id === null || id === undefined) {
      return false;
    }

    if (!(id instanceof UniqueEntityID)) {
      return false;
    }

    return id.toValue() === this.value;
  }

  public toString(): string {
    return String(this.value);
  }

  public toValue(): string {
    return this.value;
  }
}