import { api } from './client';
import type { ApiEnvelope, Paginated } from './types';

export type InventoryVariant = {
  id: number;
  sku: string;
  stock_quantity: number;
  is_active: boolean;
};

export type InventoryProduct = {
  product_id: number;
  product_name: string;
  uses_variant_flow: boolean;
  base_stock: number | null;
  variants: InventoryVariant[];
};

export type StockUpdate =
  | { type: 'product'; id: number; stock: number }
  | { type: 'variant'; id: number; stock: number };

export type BulkUpdateResult = {
  updated: StockUpdate[];
  errors: Array<{ index: number; message: string }>;
};

export const inventoryApi = {
  list: (params?: { search?: string; page?: number; page_size?: number }) =>
    api.get<ApiEnvelope<Paginated<InventoryProduct>>>('catalog/inventory/', { params })
      .then(({ data }) => data.data),

  bulkUpdate: (updates: StockUpdate[]) =>
    api.post<ApiEnvelope<BulkUpdateResult>>('catalog/inventory/bulk-update/', { updates })
      .then(({ data }) => data.data),
};
