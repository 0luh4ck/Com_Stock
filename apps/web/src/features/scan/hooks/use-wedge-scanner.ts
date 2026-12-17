import { useEffect } from 'react';
import { createWedgeDetector } from './wedge-detector';

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

export function useWedgeScanner(onScan: (code: string) => void): void {
  useEffect(() => {
    const detector = createWedgeDetector();
    const onKeyDown = (event: KeyboardEvent) => {
      const code = detector.push(event.key, event.timeStamp);
      if (code !== null && !isEditable(event.target)) onScan(code);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onScan]);
}
