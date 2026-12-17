const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];
const PLAIN_NUMBER = /^[-+]?\d+(\.\d+)?$/;

export function neutralizeCell(value: string): string {
  if (PLAIN_NUMBER.test(value)) return value;
  return FORMULA_PREFIXES.includes(value.charAt(0)) ? `'${value}` : value;
}
