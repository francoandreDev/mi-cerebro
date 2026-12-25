import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Notas' }).click();
});

test('create, rename and delete a note', async ({ page }) => {
  const compose = page.getByRole('textbox', { name: 'Crear nueva nota' });
  await compose.fill('Nota e2e');
  await compose.press('Enter');

  // why: a new note stays in the list, already picked, and opens in full from the pane.
  await expect(page.getByRole('button', { name: /^Nota e2e/ })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir', exact: true }).click();
  await expect(page).toHaveURL(/\/notes\/.+/);

  const titleInput = page.getByRole('textbox', { name: 'Título...' });
  await expect(titleInput).toHaveValue('Nota e2e');
  await titleInput.fill('Nota de prueba e2e');
  await expect(titleInput).toHaveValue('Nota de prueba e2e');

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await expect(page).toHaveURL(/\/notes$/);
  await expect(page.getByText('Todavía no hay notas')).toBeVisible();
  await expect(page.getByRole('button', { name: /Nota de prueba e2e/ })).toHaveCount(0);
});
