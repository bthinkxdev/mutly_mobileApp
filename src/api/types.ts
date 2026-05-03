export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string[]>;
};

export type Paginated<T> = {
  count: number;
  page: number;
  page_size: number;
  data: T[];
};
