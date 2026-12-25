import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { IconComponent } from '@shared/icon/icon.component';

import { MusicLibraryService } from '../services/music-library.service';
import { trackArtist, trackTitle } from '../utils/music-format';

@Component({
  selector: 'mc-queue-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  templateUrl: './queue-panel.container.html',
  styleUrl: './queue-panel.container.css',
})
export class QueuePanelContainer {
  protected readonly player = inject(PlayerService);
  private readonly library = inject(MusicLibraryService);
  private readonly i18n = inject(I18nService);

  protected readonly rows = computed(() => {
    const queue = this.player.queue();
    const byId = new Map(this.library.tracks().map((t) => [t.id, t] as const));
    return queue.trackIds.flatMap((id, index) => {
      const track = byId.get(id);
      if (!track) return [];
      const artist = trackArtist(track) ?? this.t('music.album.unknownArtist');
      return [{ id, index, title: trackTitle(track), artist, offset: index - queue.index }];
    });
  });

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
