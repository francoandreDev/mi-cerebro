import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

import { MUSIC_PLAYLISTS_TUTORIAL } from './music-playlists.tutorial';
import { MUSIC_YOUTUBE_TUTORIAL } from './music-youtube.tutorial';

// why: steps that need a song (waveform, controls, selection) carry
//      `skipIfMissing`, so an empty library never leaves the card floating.
export const MUSIC_TUTORIAL: TutorialDefinition = {
  id: 'music',
  pageId: 'music',
  labelKey: 'music.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="music-add"]',
      titleKey: 'music.tutorial.upload.title',
      bodyKey: 'music.tutorial.upload.body',
      action: { event: 'click', icon: 'plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-library"]',
      titleKey: 'music.tutorial.album.title',
      bodyKey: 'music.tutorial.album.body',
      action: { event: 'click', icon: 'music-notes' },
      moreDetail: { bodyKey: 'music.tutorial.album.moreDetail' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-surface"]',
      titleKey: 'music.tutorial.play.title',
      bodyKey: 'music.tutorial.play.body',
      action: { event: 'keydown', key: ' ', icon: 'play' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-waveform"]',
      titleKey: 'music.tutorial.seek.title',
      bodyKey: 'music.tutorial.seek.body',
      action: { event: 'click', icon: 'chart-line' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-transport"]',
      titleKey: 'music.tutorial.miniplayer.title',
      bodyKey: 'music.tutorial.miniplayer.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-search"]',
      titleKey: 'music.tutorial.search.title',
      bodyKey: 'music.tutorial.search.body',
      action: { event: 'keydown', key: '/', icon: 'magnifying-glass' },
      skipIfMissing: true,
    },
    {
      // why: the checkbox only shows on hover, so the card points at the whole row.
      anchorSelector: '[data-tutorial="music-row"]',
      titleKey: 'music.tutorial.bulkSelect.title',
      bodyKey: 'music.tutorial.bulkSelect.body',
      action: { event: 'click', selector: '[data-tutorial="music-bulk-select"]', icon: 'check' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-bulk-delete"]',
      titleKey: 'music.tutorial.bulkDelete.title',
      bodyKey: 'music.tutorial.bulkDelete.body',
      action: { event: 'click', icon: 'trash' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-bulk-add-select"]',
      titleKey: 'music.tutorial.bulkAddToPlaylist.title',
      bodyKey: 'music.tutorial.bulkAddToPlaylist.body',
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-bulk-clear"]',
      titleKey: 'music.tutorial.bulkClear.title',
      bodyKey: 'music.tutorial.bulkClear.body',
      action: { event: 'click', icon: 'x' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerMusicTutorials(): void {
  const tutorials = inject(TutorialService);
  const disposers = [
    tutorials.register(MUSIC_TUTORIAL, { autoStartIfUnseen: true }),
    tutorials.register(MUSIC_PLAYLISTS_TUTORIAL, { autoStartIfUnseen: false }),
    tutorials.register(MUSIC_YOUTUBE_TUTORIAL, { autoStartIfUnseen: false }),
  ];
  inject(DestroyRef).onDestroy(() => disposers.forEach((dispose) => dispose()));
}
