import { errorResponseSchema } from '@stock/shared';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function toApiError(response: Response): Promise<ApiError> {
  const parsed = errorResponseSchema.safeParse(await response.json().catch(() => null));
  if (parsed.success) {
    const { code, message } = parsed.data.error;
    return new ApiError(response.status, code, message);
  }
  return new ApiError(response.status, 'UNKNOWN', 'Réponse inattendue du serveur');
}
