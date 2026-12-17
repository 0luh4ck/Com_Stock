import { useEffect, useState } from 'react';

export function useDebouncedValue<Value>(value: Value, delayMilliseconds: number): Value {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMilliseconds);
    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMilliseconds]);
  return debounced;
}
