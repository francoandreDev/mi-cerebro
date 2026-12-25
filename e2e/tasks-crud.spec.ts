import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Tareas' }).click();
  // why: /tasks auto-starts its own tutorial the first time it's visited in
  //      a session — blind-Escape dismiss, same as the other entity screens.
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Lista', exact: true }).click();
});

test('create, rename and delete a task', async ({ page }) => {
  await page.getByPlaceholder(/Nueva tarea/).fill('Tarea e2e');
  await page.keyboard.press('Enter');

  const row = page.getByRole('button', { name: 'Tarea e2e', exact: true });
  await expect(row).toBeVisible();
  await row.click();
  await expect(page).toHaveURL(/\/tasks\/.+/);

  const titleInput = page.getByRole('textbox', { name: 'Título...' });
  await expect(titleInput).toHaveValue('Tarea e2e');
  await titleInput.fill('Tarea de prueba e2e');
  await expect(titleInput).toHaveValue('Tarea de prueba e2e');

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByRole('button', { name: 'Tarea de prueba e2e', exact: true })).toHaveCount(
    0,
  );
});

test('a date in the text picks the column, and the check harvests the task', async ({ page }) => {
  await page.getByPlaceholder(/Nueva tarea/).fill('Llamar al seguro mañana');
  await page.keyboard.press('Enter');

  const week = page.getByRole('region', { name: 'Esta semana' });
  const row = week.getByRole('button', { name: 'Llamar al seguro', exact: true });
  await expect(row).toBeVisible();

  // why: the same move the drag does, from the keyboard.
  await row.focus();
  await page.keyboard.press('Shift+ArrowLeft');
  const today = page.getByRole('region', { name: 'Hoy' });
  await expect(today.getByRole('button', { name: 'Llamar al seguro', exact: true })).toBeVisible();

  await page.getByRole('checkbox', { name: 'Marcar Llamar al seguro como hecha' }).click();
  await expect(today.getByRole('button', { name: 'Llamar al seguro', exact: true })).toHaveCount(0);
  await expect(page.getByText('1 cosechada hoy')).toBeVisible();
});

test('a task moves to a folder from its own page', async ({ page }) => {
  await page.getByPlaceholder(/Nueva tarea/).fill('Tarea viajera');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Tarea viajera', exact: true }).click();

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Mover a carpeta' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill('mudanza');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('navigation').getByText('Mudanza', { exact: true })).toBeVisible();
});
