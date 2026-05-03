import { api } from './client';
import type { ApiEnvelope, Paginated } from './types';

export type ReportFilters = {
  date_preset?: 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom';
  date_from?: string;
  date_to?: string;
  status?: string;
  payment_method?: string;
  product_id?: number;
  category_id?: number;
  page?: number;
  page_size?: number;
};

export type ReportSummary = {
  total_orders: number;
  total_revenue: string;
  avg_order_value: string;
  top_product_name?: string;
};

export type ReportOrder = {
  order_number: string;
  status: string;
  total: string;
  customer_email?: string;
  payment_method: string;
  created_at: string;
};

export type ReportProduct = {
  id: number;
  name: string;
  category: string;
  units_sold: number;
  revenue: string;
  order_count: number;
};

export type ReportCustomer = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  order_count: number;
  total_spent: string;
};

export const reportsApi = {
  summary: (filters?: ReportFilters) =>
    api.get<ApiEnvelope<ReportSummary>>('reports/summary/', { params: filters })
      .then(({ data }) => data.data),

  orders: (filters?: ReportFilters) =>
    api.get<ApiEnvelope<Paginated<ReportOrder>>>('reports/orders/', { params: filters })
      .then(({ data }) => data.data),

  products: (filters?: ReportFilters) =>
    api.get<ApiEnvelope<Paginated<ReportProduct>>>('reports/products/', { params: filters })
      .then(({ data }) => data.data),

  customers: (filters?: ReportFilters) =>
    api.get<ApiEnvelope<Paginated<ReportCustomer>>>('reports/customers/', { params: filters })
      .then(({ data }) => data.data),
};
