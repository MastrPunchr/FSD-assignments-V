// The product types and the type guard from Unit 2 Lesson 3.

export type Product = {
  name: string;
  price: number;
  category: string;
  in_stock: boolean;
};

export type ProductRecord = {
  id: string;
  data: Product;
  created_at: string;
  updated_at: string;
};

export function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' && value !== null &&
    'name' in value && typeof value.name === 'string' &&
    'price' in value && typeof value.price === 'number' &&
    'category' in value && typeof value.category === 'string' &&
    'in_stock' in value && typeof value.in_stock === 'boolean'
  );
}

export function isProductRecord(value: unknown): value is ProductRecord {
  return (
    typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'data' in value && isProduct(value.data)
  );
}
