import { test, expect, type Page } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
});

/** Opens a section of Respaldo and closes the tour it starts the first time. */
async function openBackup(page: Page, tab: string): Promise<void> {
  await page.getByRole('button', { name: 'Respaldo' }).click();
  // why: until it opens, Escape would still belong to the page being left.
  await expect(page.getByRole('heading', { name: 'Respaldo', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: tab, exact: true }).click();
  await page.keyboard.press('Escape');
}

test('something deleted can be read in the trash and brought back', async ({ page }) => {
  await page.getByRole('button', { name: 'Listas' }).click();
  await page.keyboard.press('Escape');
  const compose = page.getByPlaceholder('Nueva lista');
  await compose.fill('Lista borrada');
  await compose.press('Enter');
  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await openBackup(page, 'Papelera');
  await expect(page.getByRole('button', { name: 'Ver Lista borrada' })).toBeVisible();
  await page.getByRole('button', { name: /^Restaurar/ }).click();
  await expect(page.getByRole('button', { name: 'Ver Lista borrada' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Listas' }).click();
  await expect(page.getByRole('button', { name: /Lista borrada/ }).first()).toBeVisible();
});

test('the GitHub steps check each field, hide the token and never call out', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    if (/github|isomorphic/.test(new URL(r.url()).hostname)) outside.push(r.url());
  });
  await openBackup(page, 'GitHub');

  const repo = page.getByPlaceholder('https://github.com/usuario/repositorio');
  await repo.fill('no es una dirección');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText(/Tiene que ser la dirección de un repositorio/)).toBeVisible();

  await repo.fill('https://github.com/ejemplo/copia');
  await page.getByRole('button', { name: 'Continuar' }).click();
  const token = page.locator('input[type="password"]');
  await token.fill('token-de-prueba');
  await page.getByRole('button', { name: 'Continuar' }).click();

  await expect(token).toHaveCount(0);
  expect(await page.content()).not.toContain('token-de-prueba');
  expect(outside).toEqual([]);
});

test('settings are found by search and kept', async ({ page }) => {
  await page.getByRole('button', { name: 'Configuración', exact: true }).click();
  await page.keyboard.press('Escape');

  const search = page.getByPlaceholder('Buscar un ajuste');
  await search.fill('zona');
  await expect(page.getByRole('heading', { name: 'Zona horaria' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Empezar a avisar' })).toHaveCount(0);
  await search.fill('');

  const every = page.getByRole('spinbutton', { name: 'Guardar una versión' });
  await every.fill('15');
  await every.press('Enter');
  await page.getByRole('button', { name: 'Notas' }).click();
  await page.getByRole('button', { name: 'Configuración', exact: true }).click();
  await expect(every).toHaveValue('15');
});
