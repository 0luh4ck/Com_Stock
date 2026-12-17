export interface PageRequest {
  readonly page: number;
  readonly pageSize: number;
}

export function pageArguments(request: PageRequest): { skip: number; take: number } {
  return { skip: (request.page - 1) * request.pageSize, take: request.pageSize };
}
