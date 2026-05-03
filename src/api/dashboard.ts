import { api } from './client';
import type { ApiEnvelope } from './types';

export type DashboardSummary = {
  orders: { today: number; week: number; month: number };
  revenue: { today: string; week: string; month: string };
  pending_orders: number;
  low_stock_count: number;
  out_of_stock_count: number;
  total_products: number;
};

export const dashboardApi = {
  summary: () =>
    api.get<ApiEnvelope<DashboardSummary>>('dashboard/summary/')
      .then(({ data }) => data.data),
};
