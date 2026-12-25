import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Listas' }).click();
  // why: /lists auto-starts its own tutorial the first time it's visited in
  //      a session — blind-Escape dismiss, same as the other entity screens.
  await page.keyboard.press('Escape');
});

test('create, rename and delete a list', async ({ page }) => {
  const compose = page.getByPlaceholder('Nueva lista');
  await compose.fill('Lista e2e');
  await compose.press('Enter');
  await expect(page).toHaveURL(/\/lists\/.+/);

  const titleInput = page.getByRole('textbox', { name: 'Título...' });
  await expect(titleInput).toHaveValue('Lista e2e');
  await titleInput.fill('Lista de prueba e2e');
  await expect(titleInput).toHaveValue('Lista de prueba e2e');

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await expect(page).toHaveURL(/\/lists$/);
  await expect(page.getByRole('button', { name: /Lista de prueba e2e/ })).toHaveCount(0);
});

test('add items to a list from the board', async ({ page }) => {
  const compose = page.getByPlaceholder('Nueva lista');
  await compose.fill('Compras');
  await compose.press('Enter');
  await expect(page).toHaveURL(/\/lists\/.+/);
  await page.getByRole('navigation', { name: 'Ubicación' }).getByRole('link').first().click();

  await page.getByRole('button', { name: 'Agregar un ítem a Compras' }).click();
  const item = page.getByRole('textbox', { name: 'Agregar un ítem a Compras' });
  await item.fill('Pan');
  await item.press('Enter');
  await item.fill('Leche');
  await item.press('Enter');

  await expect(page.getByRole('listitem').filter({ hasText: 'Pan' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Leche' })).toBeVisible();
});
