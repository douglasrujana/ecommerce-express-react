/**
 * PRODUCT DESCRIPTION VALUE OBJECT - Domain Layer
 */

import { ValueObject, DomainValidationError, ValidationUtils } from '../../../shared/domain/ValueObject.js';

interface ProductDescriptionProps {
  value: string;
}

export class ProductDescription extends ValueObject<ProductDescriptionProps> {
  private static readonly MIN_LENGTH = 10;
  private static readonly MAX_LENGTH = 2000;

  private constructor(props: ProductDescriptionProps) {
    super(props);
  }

  public static create(description: string): ProductDescription {
    return new ProductDescription({ value: description.trim() });
  }

  protected validate(props: ProductDescriptionProps): void {
    if (!props.value || typeof props.value !== 'string') {
      throw new DomainValidationError('Product description is required');
    }

    const trimmedValue = props.value.trim();
    if (!ValidationUtils.isValidLength(trimmedValue, ProductDescription.MIN_LENGTH, ProductDescription.MAX_LENGTH)) {
      throw new DomainValidationError(
        `Product description must be between ${ProductDescription.MIN_LENGTH} and ${ProductDescription.MAX_LENGTH} characters`
      );
    }
  }

  public getValue(): string {
    return this.props.value;
  }

  public getExcerpt(maxLength: number = 150): string {
    if (this.props.value.length <= maxLength) {
      return this.props.value;
    }
    return this.props.value.substring(0, maxLength).trim() + '...';
  }

  public getSearchableValue(): string {
    return this.props.value.toLowerCase().replace(/[^\w\s]/g, ' ').trim();
  }
}