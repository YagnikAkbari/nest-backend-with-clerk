export interface MetaData {
  total: number;
  limit: number;
  current_page: number;
  current_page_record: number;
  last_page: number;
}

export interface PaginatedResponse<T> {
  status: number;
  success: true;
  message: string;
  data: {
    [key: string]: T | MetaData;
    meta: MetaData;
  };
}
export function formatPaginatedResponse<T>(
  key: string,
  data: T,
  meta: MetaData,
  message: string,
): PaginatedResponse<T> {
  const { total, limit, current_page, last_page, current_page_record } = meta;

  return {
    status: 200,
    success: true,
    message,
    data: {
      [key]: data,
      meta: {
        total,
        limit,
        current_page,
        last_page,
        current_page_record,
      },
    },
  };
}
