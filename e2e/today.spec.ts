import { expect, test } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
});

const sidebar = (name: string) => ({ name, exact: true }) as const;

test('today: a captured task shows up, can be ticked and unticked', async ({ page }) => {
  await page.getByRole('button', sidebar('Hoy')).click();
  const field = page.getByPlaceholder('Escribí una nota, tarea o recordatorio');
  await field.fill('Regar el limonero hoy');
  await field.press('Enter');
  await expect(page.getByText('Tarea para hoy: Regar el limonero.')).toBeVisible();

  const pending = page.getByRole('checkbox', { name: 'Marcar Regar el limonero como hecha' });
  await expect(pending).toHaveAttribute('aria-checked', 'false');
  await pending.click();
  const done = page.getByRole('checkbox', { name: 'Marcar Regar el limonero como pendiente' });
  await expect(done).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Nada pendiente para hoy.')).toBeVisible();
});

test('reminders: quick add, done and reopen', async ({ page }) => {
  await page.getByRole('button', sidebar('Recordatorios')).click();
  const field = page.getByRole('textbox', { name: 'Nuevo recordatorio' });
  await field.fill('Llamar a mamá mañana a las 9');
  await field.press('Enter');

  const row = page.locator('mc-reminder-row', { hasText: 'Llamar a mamá' });
  await expect(row).toContainText('9:00');
  await expect(page.getByRole('heading', { name: 'Mañana' })).toBeVisible();
  await row.getByRole('button', { name: 'Hecho' }).click();
  await expect(row).toHaveCount(0);

  await page.getByRole('button', { name: 'Entregados' }).click();
  await row.getByRole('button', { name: 'Reabrir' }).click();
  await page.getByRole('button', { name: 'Entregados' }).click();
  await expect(row).toHaveCount(1);
});

test('calendar: adds a task to the chosen day', async ({ page }) => {
  await page.getByRole('button', sidebar('Calendario')).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.locator('[data-day$="-15"]').click();
  await page.getByRole('button', { name: 'Agregar al 15' }).click();
  await page.getByPlaceholder('Nombre').fill('Entregar el informe');
  await page.getByPlaceholder('Nombre').press('Enter');
  await expect(page.locator('[data-day$="-15"]')).toContainText('Entregar el informe');
  await expect(
    page.getByRole('checkbox', { name: 'Marcar Entregar el informe como hecha' }),
  ).toBeVisible();
});
