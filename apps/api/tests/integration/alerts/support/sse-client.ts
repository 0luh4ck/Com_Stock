export interface EventStream {
  readonly response: Response;
  readUntil(text: string, timeoutMilliseconds: number): Promise<string>;
  close(): Promise<void>;
}

type StreamReader = ReadableStreamDefaultReader<unknown>;

async function readInto(reader: StreamReader, decoder: TextDecoder): Promise<string | null> {
  const chunk = await reader.read();
  if (chunk.done) return null;
  return chunk.value instanceof Uint8Array ? decoder.decode(chunk.value) : '';
}

function createReadUntil(reader: StreamReader | undefined) {
  const decoder = new TextDecoder();
  let received = '';
  return async (text: string, timeoutMilliseconds: number): Promise<string> => {
    const deadline = Date.now() + timeoutMilliseconds;
    while (reader && !received.includes(text) && Date.now() < deadline) {
      const piece = await readInto(reader, decoder);
      if (piece === null) break;
      received += piece;
    }
    return received;
  };
}

export async function openEventStream(baseUrl: string, accessToken: string): Promise<EventStream> {
  const controller = new AbortController();
  const headers = { Authorization: `Bearer ${accessToken}` };
  const response = await fetch(`${baseUrl}/api/v1/events`, { headers, signal: controller.signal });
  const reader = response.body?.getReader();
  return {
    response,
    readUntil: createReadUntil(reader),
    close: async () => {
      controller.abort();
      await reader?.cancel().catch(() => undefined);
    },
  };
}
