import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the link field lives inside "Agregar música", so the first step opens it and
//      the rest are skipped when the user moves on without practicing the click.
export const MUSIC_YOUTUBE_TUTORIAL: TutorialDefinition = {
  id: 'music-youtube',
  pageId: 'music',
  labelKey: 'music.tutorial.flow.youtube',
  steps: [
    {
      anchorSelector: '[data-tutorial="music-add"]',
      titleKey: 'music.tutorial.youtubeOpen.title',
      bodyKey: 'music.tutorial.youtubeOpen.body',
      action: { event: 'click', icon: 'plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-youtube-input"]',
      titleKey: 'music.tutorial.youtubeUrl.title',
      bodyKey: 'music.tutorial.youtubeUrl.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="music-youtube-download"]',
      titleKey: 'music.tutorial.youtubeDownload.title',
      bodyKey: 'music.tutorial.youtubeDownload.body',
      action: { event: 'click', icon: 'download-simple' },
      skipIfMissing: true,
    },
  ],
};
