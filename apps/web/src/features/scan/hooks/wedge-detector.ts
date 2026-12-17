const MAX_GAP_MILLISECONDS = 50;
const MIN_LENGTH = 4;

export interface WedgeDetector {
  readonly push: (key: string, time: number) => string | null;
}

export function createWedgeDetector(): WedgeDetector {
  let buffer = '';
  let last = 0;
  const push = (key: string, time: number): string | null => {
    const slow = time - last > MAX_GAP_MILLISECONDS;
    last = time;
    if (key === 'Enter') {
      const code = slow ? '' : buffer;
      buffer = '';
      return code.length >= MIN_LENGTH ? code : null;
    }
    if (key.length === 1) buffer = slow ? key : buffer + key;
    return null;
  };
  return { push };
}
