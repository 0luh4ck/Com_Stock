import { toApiError } from './api-error';
import { rawRequest } from './http-client';
import { refreshSession } from './session-refresh';

async function fetchFile(path: string): Promise<Response> {
  const response = await rawRequest(path, 'GET', undefined);
  if (response.status !== 401) return response;
  return (await refreshSession()) ? rawRequest(path, 'GET', undefined) : response;
}

export async function downloadFile(path: string, filename: string): Promise<void> {
  const response = await fetchFile(path);
  if (!response.ok) throw await toApiError(response);
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
