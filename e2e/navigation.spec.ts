import { test, expect } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
});

test('sidebar navigates across sections', async ({ page }) => {
  const sections = page.getByRole('navigation', { name: 'Secciones' });
  const visit = async (name: string, url: RegExp): Promise<void> => {
    await sections.getByRole('button', { name }).click();
    await expect(page).toHaveURL(url);
    await expect(sections.getByRole('button', { name })).toHaveAttribute('aria-current', 'page');
  };

  await visit('Notas', /\/notes/);
  await visit('Tareas', /\/tasks/);
  await visit('Metas', /\/goals/);
  await visit('Calendario', /\/calendar/);
  await visit('Respaldo', /\/history/);
  await visit('Hoy', /\/$/);
});

test('Respaldo stays active on its four routes', async ({ page }) => {
  const backup = page.getByRole('button', { name: 'Respaldo' });
  await backup.click();
  for (const route of ['variants', 'sync', 'trash', 'history']) {
    // why: a reload would discard the in-memory workspace, so move with the router's own
    //      popstate handling instead of page.goto.
    await page.evaluate((path) => {
      history.pushState(null, '', path);
      dispatchEvent(new PopStateEvent('popstate'));
    }, `/${route}`);
    await expect(page).toHaveURL(new RegExp(`/${route}`));
    await expect(backup).toHaveAttribute('aria-current', 'page');
  }
});

test('the old /dashboard address opens Hoy', async ({ page }) => {
  await page.getByRole('button', { name: 'Notas' }).click();
  await page.evaluate(() => {
    history.pushState(null, '', '/dashboard');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: 'Hoy', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('search opens from the button, Ctrl+K and Ctrl+P', async ({ page }) => {
  const input = page.locator('[data-tutorial="command-palette-input"]');
  await page.locator('[data-tutorial="command-palette-open"]').click();
  await expect(input).toBeVisible();
  for (const combo of ['Control+k', 'Control+p']) {
    await page.keyboard.press('Escape');
    await expect(input).toBeHidden();
    await page.keyboard.press(combo);
    await expect(input).toBeVisible();
  }
});

test('the help menu opens the guide and the shortcuts', async ({ page }) => {
  await page.getByRole('button', { name: 'Ayuda' }).click();
  await page.getByRole('menuitem', { name: 'Guía de mi cerebro' }).click();
  await expect(page).toHaveURL(/\/guide/);
  await page.getByRole('button', { name: 'Ayuda' }).click();
  await page.getByRole('menuitem', { name: 'Atajos de la página' }).click();
  await expect(page.getByRole('dialog', { name: 'Atajos de teclado' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('bottom bar navigates, creates and opens the full menu', async ({ page }) => {
    const bar = page.getByRole('navigation', { name: 'Principal' });
    await bar.getByRole('button', { name: 'Notas' }).click();
    await expect(page).toHaveURL(/\/notes/);

    await bar.getByRole('button', { name: 'Más' }).click();
    const sections = page.getByRole('navigation', { name: 'Secciones' });
    await expect(sections).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sections).toBeHidden();
    await expect(bar.getByRole('button', { name: 'Más' })).toBeFocused();

    await bar.getByRole('button', { name: 'Más' }).click();
    await sections.getByRole('button', { name: 'Etiquetas' }).click();
    await expect(page).toHaveURL(/\/tags/);
    await expect(sections).toBeHidden();

    await bar.getByRole('button', { name: 'Crear' }).click();
    await page.getByRole('button', { name: 'Nueva lista' }).click();
    await expect(page).toHaveURL(/\/lists\/.+/);
  });
});
