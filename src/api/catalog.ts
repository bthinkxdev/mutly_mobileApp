import { api } from './client';
import type { ApiEnvelope, Paginated } from './types';

export type Category = {
  id: number;
  name: string;
  slug: string;
  image_url?: string | null;
  is_active: boolean;
};

export type ProductImage = { id: number; url: string; is_primary: boolean; display_order: number };
export type VariantImage = { id: number; url: string; is_primary: boolean; display_order: number };

export type Variant = {
  id: number;
  sku: string;
  price: string;
  mrp: string;
  stock_quantity: number;
  weight?: string;
  is_active: boolean;
  display_order: number;
  images: VariantImage[];
};

export type ProductListItem = {
  id: number;
  name: string;
  slug: string;
  category_name?: string;
  brand?: string;
  base_price: string;
  base_mrp?: string;
  base_stock?: number | null;
  uses_variant_flow: boolean;
  is_active: boolean;
  is_featured: boolean;
  average_rating?: string;
  total_reviews?: number;
  primary_image?: string | null;
  created_at: string;
};

export type ProductDetail = ProductListItem & {
  description?: string;
  category_id?: number;
  is_bestseller?: boolean;
  is_gst_applicable?: boolean;
  gst_percentage?: string;
  hsn_code?: string;
  low_stock_threshold?: number;
  supplier?: string;
  images: ProductImage[];
  variants: Variant[];
  updated_at: string;
};

export type CreateProductPayload = {
  name: string;
  description?: string;
  brand?: string;
  category: number;
  base_price: string;
  base_mrp?: string;
  base_stock?: number;
  uses_variant_flow: boolean;
  is_active: boolean;
  is_featured?: boolean;
  is_bestseller?: boolean;
  is_gst_applicable?: boolean;
  gst_percentage?: string;
  hsn_code?: string;
  low_stock_threshold?: number;
  supplier?: string;
};

export type CreateVariantPayload = {
  sku: string;
  price: string;
  mrp: string;
  stock_quantity: number;
  weight?: string;
  is_active: boolean;
  display_order?: number;
};

export type ProductsParams = {
  search?: string;
  category_id?: number;
  is_active?: boolean;
  page?: number;
};

export const catalogApi = {
  // Products
  listProducts: (params?: ProductsParams) =>
    api.get<ApiEnvelope<Paginated<ProductListItem>>>('catalog/products/', { params })
      .then(({ data }) => data.data),

  getProduct: (id: number) =>
    api.get<ApiEnvelope<ProductDetail>>(`catalog/products/${id}/`)
      .then(({ data }) => data.data),

  createProduct: (payload: CreateProductPayload) =>
    api.post<ApiEnvelope<ProductDetail>>('catalog/products/', payload)
      .then(({ data }) => data.data),

  updateProduct: (id: number, payload: Partial<CreateProductPayload>) =>
    api.patch<ApiEnvelope<ProductDetail>>(`catalog/products/${id}/`, payload)
      .then(({ data }) => data.data),

  toggleProduct: (id: number) =>
    api.post<ApiEnvelope<{ id: number; is_active: boolean }>>(`catalog/products/${id}/toggle/`)
      .then(({ data }) => data.data),

  // Categories
  listCategories: () =>
    api.get<ApiEnvelope<Category[]>>('catalog/categories/')
      .then(({ data }) => data.data),

  createCategory: (payload: { name: string; is_active: boolean }) =>
    api.post<ApiEnvelope<Category>>('catalog/categories/', payload)
      .then(({ data }) => data.data),

  updateCategory: (id: number, payload: { name?: string; is_active?: boolean }) =>
    api.put<ApiEnvelope<Category>>(`catalog/categories/${id}/`, payload)
      .then(({ data }) => data.data),

  deleteCategory: (id: number) =>
    api.delete<ApiEnvelope<null>>(`catalog/categories/${id}/`)
      .then(({ data }) => data),

  // Variants — POST under product, PUT/DELETE directly on variant
  listVariants: (productId: number) =>
    api.get<ApiEnvelope<Variant[]>>(`catalog/products/${productId}/variants/`)
      .then(({ data }) => data.data),

  createVariant: (productId: number, payload: CreateVariantPayload) =>
    api.post<ApiEnvelope<Variant>>(`catalog/products/${productId}/variants/`, payload)
      .then(({ data }) => data.data),

  updateVariant: (variantId: number, payload: Partial<CreateVariantPayload>) =>
    api.put<ApiEnvelope<Variant>>(`catalog/variants/${variantId}/`, payload)
      .then(({ data }) => data.data),

  deleteVariant: (variantId: number) =>
    api.delete<ApiEnvelope<null>>(`catalog/variants/${variantId}/`)
      .then(({ data }) => data),
};
