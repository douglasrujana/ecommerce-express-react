export type { 
  CreateProductDto, 
  UpdateProductDto 
} from '../../../../shared/src/schemas/product';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string;
  categoryId: string;
  createdAt: Date;
  updatedAt: Date;
}