import { type Page, expect, test } from '@playwright/test';

import { completeOnboarding, enableE2eFs } from './support/workspace';

// why: there is no MP3 encoder here. The library only looks at the name and type, and
//      Chrome plays a PCM body whatever its extension, so a short tone is enough.
const tone = (seconds: number): Buffer => {
  const rate = 8000;
  const samples = rate * seconds;
  const buf = Buffer.alloc(44 + samples);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate, 28);
  buf.writeUInt16LE(1, 32);
  buf.writeUInt16LE(8, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples, 40);
  for (let i = 0; i < samples; i++) buf[44 + i] = 128 + Math.round(60 * Math.sin(i / 9));
  return buf;
};

const player = (page: Page) => page.locator('mc-now-playing');
const bar = (page: Page) => page.locator('mc-mini-player section');
const queueTitles = (page: Page) => page.locator('mc-queue-panel li .title');
const playlistTitles = (page: Page) => page.locator('mc-playlist-track-row .title');

test.beforeEach(async ({ page }) => {
  await enableE2eFs(page);
  await page.goto('/');
  await completeOnboarding(page);
  await page.getByRole('button', { name: 'Música', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Música' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Agregar música' }).click();
  await page.locator('mc-add-music input[type="file"]').setInputFiles(
    ['01 Ruta.mp3', '02 Puerto.mp3', '03 Faro.mp3'].map((name) => ({
      name,
      mimeType: 'audio/mpeg',
      buffer: tone(20),
    })),
  );
  await expect(page.getByRole('button', { name: /^Reproducir: Ruta/ })).toBeVisible();
});

test('plays from the library, with one player on screen at a time', async ({ page }) => {
  await page.getByRole('button', { name: /^Reproducir: Ruta/ }).click();
  await expect(player(page).getByRole('heading', { name: 'Ruta' })).toBeVisible();
  await expect(queueTitles(page)).toHaveText(['Ruta', 'Puerto', 'Faro']);
  await expect(bar(page)).toHaveCount(0);

  await player(page).getByRole('button', { name: 'Siguiente' }).click();
  await expect(player(page).getByRole('heading', { name: 'Puerto' })).toBeVisible();

  const slider = player(page).getByRole('slider');
  await expect(slider).toHaveAttribute('aria-valuemax', '20');
  await player(page).getByRole('button', { name: 'Pausar' }).click();
  await slider.press('Home');
  await slider.press('PageUp');
  await expect(slider).toHaveAttribute('aria-valuenow', '10');

  await page.getByRole('button', { name: 'Notas', exact: true }).first().click();
  await expect(bar(page)).toContainText('Puerto');
  await bar(page)
    .getByRole('button', { name: /^Ver lo que suena/ })
    .click();
  await expect(player(page)).toBeVisible();
  await expect(bar(page)).toHaveCount(0);

  await page.getByRole('button', { name: 'Vaciar' }).click();
  await expect(player(page).getByText('No hay nada sonando')).toBeVisible();
});

test('builds a playlist, reorders it and plays it', async ({ page }) => {
  await page.getByRole('button', { name: 'Playlists', exact: true }).click();
  await page.getByRole('button', { name: 'Nueva playlist' }).click();
  const name = page.getByRole('textbox', { name: 'Nombre de la playlist' });
  await expect(name).toBeFocused();
  await name.fill('Domingos');
  await name.press('Enter');
  await expect(page.locator('mc-playlists-panel')).toContainText('Domingos');

  await page.getByRole('button', { name: 'Agregar canciones' }).click();
  const add = page.locator('mc-playlist-add-songs');
  for (const title of ['Ruta', 'Puerto', 'Faro']) {
    await add.getByRole('button', { name: `Agregar: ${title}`, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await expect(playlistTitles(page)).toHaveText(['Ruta', 'Puerto', 'Faro']);

  await page.getByRole('button', { name: /^Mover Faro/ }).press('ArrowUp');
  await expect(playlistTitles(page)).toHaveText(['Ruta', 'Faro', 'Puerto']);
  await page
    .locator('mc-playlist-track-row')
    .nth(2)
    .dragTo(page.locator('mc-playlist-track-row').nth(0));
  await expect(playlistTitles(page)).toHaveText(['Puerto', 'Ruta', 'Faro']);
  await page.getByRole('button', { name: 'Quitar: Faro' }).click();
  await expect(playlistTitles(page)).toHaveText(['Puerto', 'Ruta']);

  await page.getByRole('button', { name: 'Reproducir', exact: true }).click();
  await expect(bar(page)).toContainText('Puerto');
  await expect(page.locator('mc-playlists-panel')).toContainText('2 canciones, suena ahora');
});

test('drags the selected songs from the library into a playlist', async ({ page }) => {
  await page.getByRole('button', { name: 'Playlists', exact: true }).click();
  await page.getByRole('button', { name: 'Nueva playlist' }).click();
  await expect(page.getByRole('textbox', { name: 'Nombre de la playlist' })).toBeFocused();
  await page.getByRole('button', { name: 'Álbumes', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Seleccionar: Ruta' }).click();
  await page.getByRole('checkbox', { name: 'Seleccionar: Faro' }).click({ modifiers: ['Shift'] });
  await expect(page.getByText('3 seleccionadas')).toBeVisible();

  await page.getByRole('button', { name: /^Reproducir: Ruta/ }).hover();
  await page.mouse.down();
  // why: Playwright's first move onto an element only enters it; the second one is the
  //      "dragover" the page listens to.
  const playlists = page.getByRole('button', { name: 'Playlists', exact: true });
  await playlists.hover();
  await playlists.hover({ position: { x: 10, y: 10 } });
  const row = page.locator('mc-playlists-panel .playlist').first();
  await expect(row).toBeVisible();
  await row.hover();
  await row.hover({ position: { x: 20, y: 20 } });
  await page.mouse.up();
  await expect(row).toContainText('3 canciones');
  await expect(playlistTitles(page)).toHaveCount(3);
});
