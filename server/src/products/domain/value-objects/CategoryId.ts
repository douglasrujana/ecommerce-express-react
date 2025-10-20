/**
 * CATEGORY ID VALUE OBJECT - Domain Layer
 */

import { ValueObject, DomainValidationError } from '../../../shared/domain/ValueObject.js';

interface CategoryIdProps {
  value: string;
}

export class CategoryId extends ValueObject<CategoryIdProps> {
  private constructor(props: CategoryIdProps) {
    super(props);
  }

  public static create(id: string): CategoryId {
    return new CategoryId({ value: id.trim() });
  }

  protected validate(props: CategoryIdProps): void {
    if (!props.value || typeof props.value !== 'string') {
      throw new DomainValidationError('Category ID is required');
    }

    const trimmedValue = props.value.trim();
    if (trimmedValue.length === 0) {
      throw new DomainValidationError('Category ID cannot be empty');
    }

    // Validar formato UUID o similar
    if (!/^[a-zA-Z0-9\-_]+$/.test(trimmedValue)) {
      throw new DomainValidationError('Category ID contains invalid characters');
    }
  }

  public getValue(): string {
    return this.props.value;
  }
}