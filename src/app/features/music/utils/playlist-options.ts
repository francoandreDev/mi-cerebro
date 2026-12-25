import type { TranslationKey } from '@core/i18n/i18n.types';
import type { MenuOption } from '@shared/menu-button/menu-button.component';

import type { PlaylistSummary } from '../models/music.types';

export const NEW_PLAYLIST = 'new-playlist';

/** "Add to playlist" menu: every playlist, then the option to create one. */
export function playlistOptions(
  playlists: readonly PlaylistSummary[],
  t: (key: TranslationKey) => string,
): readonly MenuOption[] {
  return [
    ...playlists.map((p) => ({ key: p.id, label: p.title || t('music.untitledPlaylist') })),
    {
      key: NEW_PLAYLIST,
      label: t('music.newPlaylist'),
      icon: 'plus',
      separator: playlists.length > 0,
    },
  ];
}
