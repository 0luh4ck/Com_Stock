import { ApiError } from '@/lib/api/api-error';

function detailMessage(detail: unknown): string {
  if (typeof detail === 'string') return detail;
  if (typeof detail === 'object' && detail !== null && 'message' in detail) {
    return typeof detail.message === 'string' ? detail.message : '';
  }
  return '';
}

export function failureText(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Opération impossible.';
  const extra = error.details.map(detailMessage).filter((text) => text !== '');
  return extra.length > 0 ? `${error.message} : ${extra.join(' ; ')}` : error.message;
}
