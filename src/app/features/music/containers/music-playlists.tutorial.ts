import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: every anchor after the first exists only in the Playlists view, most of them
//      only with a playlist open, hence `skipIfMissing`.
export const MUSIC_PLAYLISTS_TUTORIAL: TutorialDefinition = {
  id: 'music-playlists',
  pageId: 'music',
  labelKey: 'music.tutorial.flow.playlists',
  steps: [
    {
      anchorSelector: '[data-tutorial="music-views"] button:last-child',
      titleKey: 'music.tutorial.tabPlaylists.title',
      bodyKey: 'music.tutorial.tabPlaylists.body',
      action: { event: 'click', icon: 'list-bullets' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlists-create"]',
      titleKey: 'music.tutorial.playlistCreate.title',
      bodyKey: 'music.tutorial.playlistCreate.body',
      action: { event: 'click', icon: 'plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlists-row"]',
      titleKey: 'music.tutorial.playlistOpen.title',
      bodyKey: 'music.tutorial.playlistOpen.body',
      action: { event: 'click' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlist-play"]',
      titleKey: 'music.tutorial.playlistPlay.title',
      bodyKey: 'music.tutorial.playlistPlay.body',
      action: { event: 'click', icon: 'play' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlist-shuffle"]',
      titleKey: 'music.tutorial.playlistShuffle.title',
      bodyKey: 'music.tutorial.playlistShuffle.body',
      action: { event: 'click', icon: 'shuffle' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlist-track-row"]',
      titleKey: 'music.tutorial.playlistReorder.title',
      bodyKey: 'music.tutorial.playlistReorder.body',
      action: { event: 'dragstart' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlist-add-toggle"]',
      titleKey: 'music.tutorial.playlistAddTracks.title',
      bodyKey: 'music.tutorial.playlistAddTracks.body',
      action: { event: 'click', icon: 'plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-playlist-more"]',
      titleKey: 'music.tutorial.playlistMore.title',
      bodyKey: 'music.tutorial.playlistMore.body',
      action: { event: 'click', icon: 'star' },
      skipIfMissing: true,
    },
  ],
};
