import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Libros' }).click();
  // why: /books auto-starts its own tutorial the first time it's visited in
  //      a session, on top of the command palette one completeOnboarding
  //      already dismissed — same blind-Escape pattern.
  await page.keyboard.press('Escape');
});

test('create, rename and delete a book', async ({ page }) => {
  await page.getByRole('button', { name: 'Nuevo libro' }).click();
  await expect(page).toHaveURL(/\/books\/.+/);

  const titleInput = page.getByRole('textbox', { name: 'Título del libro...' });
  await expect(titleInput).toBeVisible();
  await titleInput.fill('Libro de prueba e2e');
  await expect(titleInput).toHaveValue('Libro de prueba e2e');

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Mover a papelera' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await expect(page).toHaveURL(/\/books$/);
});

test('write a chapter, find it from the shelf and resume from the cover', async ({ page }) => {
  await page.getByRole('button', { name: 'Nuevo libro' }).click();
  await page.getByRole('textbox', { name: 'Título del libro...' }).fill('Cuaderno e2e');
  await page.getByRole('button', { name: 'Nuevo capítulo' }).click();

  await page.getByRole('textbox', { name: 'Título del capítulo...' }).fill('Los pórticos');
  await page.locator('mc-chapter-editor-pane .ProseMirror').click();
  await page.keyboard.type('Primera línea del capítulo');
  await expect(page.getByRole('status')).toHaveText('Guardado');

  // The chapter text can be selected with the mouse: the drawing layer is out of the way.
  await page.getByText('Primera línea del capítulo').dblclick();
  await expect(page.locator('[data-testid="selection-menu"]')).toBeVisible();

  await page.getByRole('link', { name: 'Cuaderno e2e' }).click();
  await expect(page.getByRole('button', { name: 'Seguir en Los pórticos' })).toBeVisible();

  // Moving the pointer from the row to its menu must not close the menu.
  await page.getByRole('button', { name: 'Nuevo capítulo' }).click();
  await page.getByRole('link', { name: 'Cuaderno e2e' }).click();
  const rows = page.locator('mc-chapter-row');
  await expect(rows).toHaveCount(2);
  await rows.last().hover();
  await rows.last().getByRole('button', { name: 'Más' }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('button', { name: 'Sí, eliminar' }).click();
  await expect(rows).toHaveCount(1);

  await page.getByRole('link', { name: 'Libros', exact: true }).click();
  await page.getByRole('textbox', { name: 'Buscar libro o capítulo' }).fill('porticos');
  await expect(page.getByRole('button', { name: /Los pórticos/ })).toBeVisible();
});
