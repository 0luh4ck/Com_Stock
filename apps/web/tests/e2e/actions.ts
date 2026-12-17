import { expect, type Locator, type Page } from '@playwright/test';

export interface Step {
  readonly label: string;
  readonly pick?: string;
  readonly text?: string;
  readonly choice?: string;
}

async function choose(form: Locator, step: Step): Promise<void> {
  const select = form.getByLabel(`${step.label}, résultats`);
  if (step.pick) await form.getByLabel(step.label, { exact: true }).fill(step.pick);
  const option = select
    .locator('option')
    .filter({ hasText: step.pick ?? '' })
    .nth(step.pick ? 0 : 1);
  await expect(option).toBeAttached();
  await select.selectOption({ label: (await option.textContent()) ?? '' });
}

export async function runAction(page: Page, name: string, steps: readonly Step[]): Promise<void> {
  const form = page.getByRole('form', { name, exact: true });
  for (const step of steps) {
    if (step.choice !== undefined) await form.getByLabel(step.label).selectOption(step.choice);
    else if (step.text !== undefined)
      await form.getByLabel(step.label, { exact: true }).fill(step.text);
    else await choose(form, step);
  }
  await form.getByRole('button', { name, exact: true }).click();
}
