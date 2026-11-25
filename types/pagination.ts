export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface Paginated<T> {
  data: T[];
  pagination: PageMeta;
}

export interface CursorMeta {
  limit: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface CursorPaginated<T> {
  data: T[];
  pagination: CursorMeta;
}
