const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

export function isFormulaLike(value: string): boolean {
  return FORMULA_PREFIXES.includes(value.charAt(0));
}
