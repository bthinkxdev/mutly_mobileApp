import { api } from './client';
import type { ApiEnvelope, Paginated } from './types';

export type OrderStatus = 'placed' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type OrderListItem = {
  id: number;
  order_number: string;
  status: OrderStatus;
  total: string;
  customer_name: string;
  customer_phone?: string;
  customer_email?: string | null;
  payment_status: string;
  created_at: string;
};

export type OrderAddress = {
  full_name: string;
  phone: string;
  email?: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
};

export type OrderItem = {
  id: number;
  product_id: number;
  product_name: string;
  variant_snapshot?: Record<string, string> | null;
  unit_price: string;
  quantity: number;
  line_total: string;
  hsn_code?: string;
  gst_percentage?: string;
};

export type OrderPayment = {
  method: string;
  status: string;
  amount: string;
  processed_at?: string;
};

export type OrderShipment = {
  shiprocket_order_id?: string;
  shiprocket_shipment_id?: string;
  awb_code?: string;
  courier_name?: string;
  current_status?: string;
  label_url?: string;
  is_cancelled: boolean;
} | null;

export type OrderDetail = {
  id: number;
  order_number: string;
  status: OrderStatus;
  subtotal: string;
  shipping: string;
  gst_total: string;
  total: string;
  customer_email?: string | null;
  created_at: string;
  updated_at: string;
  address: OrderAddress;
  items: OrderItem[];
  payment: OrderPayment;
  shipment: OrderShipment;
};

export type OrdersParams = {
  status?: OrderStatus;
  search?: string;
  page?: number;
};

export const ordersApi = {
  list: (params?: OrdersParams) =>
    api.get<ApiEnvelope<OrderListItem[]>>('orders/', { params })
      .then(({ data }) => data.data),

  detail: (orderNumber: string) =>
    api.get<ApiEnvelope<OrderDetail>>(`orders/${orderNumber}/`)
      .then(({ data }) => data.data),

  updateStatus: (orderNumber: string, status: OrderStatus) =>
    api.patch<ApiEnvelope<{ order_number: string; status: OrderStatus }>>(
      `orders/${orderNumber}/status/`,
      { status }
    ).then(({ data }) => data.data),

  retryShipment: (orderNumber: string) =>
    api.post<ApiEnvelope<null>>(`orders/${orderNumber}/shipment/retry/`)
      .then(({ data }) => data),

  cancelShipment: (orderNumber: string) =>
    api.post<ApiEnvelope<null>>(`orders/${orderNumber}/shipment/cancel/`)
      .then(({ data }) => data),

  refreshTracking: (orderNumber: string) =>
    api.post<ApiEnvelope<{ status: string; eta?: string; activities: unknown[] }>>(
      `orders/${orderNumber}/shipment/refresh-tracking/`
    ).then(({ data }) => data.data),
};
