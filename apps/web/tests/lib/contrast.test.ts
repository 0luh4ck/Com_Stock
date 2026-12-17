import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { contrastRatio, parseTheme } from './contrast';

const css = readFileSync(join(import.meta.dirname, '../../src/styles/tokens.css'), 'utf8');

const TEXT_PAIRS = [
  ['foreground', 'background'],
  ['card-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['muted-foreground', 'muted'],
  ['primary-foreground', 'primary'],
  ['secondary-foreground', 'secondary'],
  ['accent-foreground', 'accent'],
  ['destructive-foreground', 'destructive'],
  ['success-text', 'card'],
  ['warning-text', 'card'],
  ['danger-text', 'card'],
  ['success-text', 'background'],
  ['warning-text', 'background'],
  ['danger-text', 'background'],
] as const;

const COMPONENT_PAIRS = [
  ['ring', 'background'],
  ['ring', 'card'],
  ['primary', 'background'],
] as const;

it.each([':root', '.dark'] as const)('texte : contraste AA (4,5) sur le thème %s', (selector) => {
  const theme = parseTheme(css, selector);
  for (const [text, surface] of TEXT_PAIRS) {
    const ratio = contrastRatio(theme.get(text) ?? '#000000', theme.get(surface) ?? '#000000');
    expect(ratio, `${text} sur ${surface} (${selector})`).toBeGreaterThanOrEqual(4.5);
  }
});

it.each([':root', '.dark'] as const)(
  'composants : contraste 3 (focus, primaire) sur %s',
  (selector) => {
    const theme = parseTheme(css, selector);
    for (const [component, surface] of COMPONENT_PAIRS) {
      const ratio = contrastRatio(
        theme.get(component) ?? '#000000',
        theme.get(surface) ?? '#000000',
      );
      expect(ratio, `${component} sur ${surface} (${selector})`).toBeGreaterThanOrEqual(3);
    }
  },
);

it('les deux thèmes définissent les mêmes jetons', () => {
  const light = [...parseTheme(css, ':root').keys()].filter((name) => name !== 'radius');
  const dark = [...parseTheme(css, '.dark').keys()];
  expect(dark.sort()).toEqual(light.sort());
});

it('lit bien les jetons des deux thèmes et calcule des ratios connus', () => {
  expect(parseTheme(css, ':root').size).toBeGreaterThanOrEqual(25);
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0);
  expect(contrastRatio('#06b6d4', '#f8fafc')).toBeLessThan(3);
});
