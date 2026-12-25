import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Metas' }).click();
  // why: /goals auto-starts its own tutorial the first time it's visited in
  //      a session (delayed enough that a lone test run can beat it, but not
  //      under full-suite parallel load) — same blind-Escape pattern as the
  //      other entity screens with their own tutorial.
  await page.keyboard.press('Escape');
});

test('create, rename and delete a goal', async ({ page }) => {
  await page.getByPlaceholder('¿Qué querés lograr?').fill('Meta e2e');
  await page.keyboard.press('Enter');

  // why: the new goal is picked right away, so its panel is the way in.
  await expect(page.getByRole('heading', { name: 'Meta e2e' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir la meta' }).click();
  await expect(page).toHaveURL(/\/goals\/.+/);
  // why: a goal's page auto-offers its own tutorial on top of the content.
  await page.keyboard.press('Escape');

  const titleInput = page.getByRole('textbox', { name: 'Título...' });
  await expect(titleInput).toHaveValue('Meta e2e');
  await titleInput.fill('Meta de prueba e2e');
  await expect(titleInput).toHaveValue('Meta de prueba e2e');

  await page.getByRole('button', { name: 'Más', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Eliminar' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Sí, mover' }).click();

  await expect(page).toHaveURL(/\/goals$/);
  await expect(page.getByRole('button', { name: /Meta de prueba e2e/ })).toHaveCount(0);
});

test('add steps to a goal and mark one from the panel', async ({ page }) => {
  await page.getByPlaceholder('¿Qué querés lograr?').fill('Correr 10 km');
  await page.keyboard.press('Enter');
  const newStep = page.getByPlaceholder('Agregar un paso');
  for (const title of ['Correr 3 km', 'Correr 5 km']) {
    await newStep.fill(title);
    await newStep.press('Enter');
    await expect(page.getByRole('checkbox', { name: `Marcar ${title} como hecho` })).toBeVisible();
  }
  await page.getByRole('checkbox', { name: 'Marcar Correr 3 km como hecho' }).click();

  const sky = page.getByRole('region', { name: 'Cielo de metas' });
  await expect(sky.getByRole('button', { name: /^Correr 10 km/ })).toContainText('1 de 2');

  await page.getByRole('button', { name: 'Lista', exact: true }).click();
  await expect(page.getByRole('button', { name: /Correr 10 km/ })).toContainText(
    'Sigue: Correr 5 km',
  );
});
