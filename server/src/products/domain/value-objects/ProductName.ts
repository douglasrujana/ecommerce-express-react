/**
 * PRODUCT NAME VALUE OBJECT - Domain Layer
 */

import { ValueObject, DomainValidationError, ValidationUtils } from '../../../shared/domain/ValueObject.js';

interface ProductNameProps {
  value: string;
}

export class ProductName extends ValueObject<ProductNameProps> {
  private static readonly MIN_LENGTH = 2;
  private static readonly MAX_LENGTH = 200;

  private constructor(props: ProductNameProps) {
    super(props);
  }

  public static create(name: string): ProductName {
    return new ProductName({ value: name.trim() });
  }

  protected validate(props: ProductNameProps): void {
    if (!props.value || typeof props.value !== 'string') {
      throw new DomainValidationError('Product name is required');
    }

    const trimmedValue = props.value.trim();
    if (!ValidationUtils.isValidLength(trimmedValue, ProductName.MIN_LENGTH, ProductName.MAX_LENGTH)) {
      throw new DomainValidationError(
        `Product name must be between ${ProductName.MIN_LENGTH} and ${ProductName.MAX_LENGTH} characters`
      );
    }

    // Validar caracteres permitidos
    if (!/^[a-zA-Z0-9\s\-_.,()&]+$/.test(trimmedValue)) {
      throw new DomainValidationError('Product name contains invalid characters');
    }
  }

  public getValue(): string {
    return this.props.value;
  }

  public getSearchableValue(): string {
    return this.props.value.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
  }
}