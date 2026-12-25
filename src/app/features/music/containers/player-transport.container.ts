import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { IconComponent } from '@shared/icon/icon.component';

/** Shuffle, previous, play, next and repeat. Same buttons in the page and the bar. */
@Component({
  selector: 'mc-player-transport',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @if (!compact()) {
      <button
        type="button"
        [attr.aria-pressed]="player.shuffle()"
        [attr.aria-label]="t('music.shuffle')"
        [title]="t('music.shuffle')"
        (click)="player.toggleShuffle()"
      >
        <mc-icon name="shuffle" />
      </button>
    }
    <button
      type="button"
      [attr.aria-label]="t('music.prev')"
      [title]="t('music.prev')"
      (click)="player.prev()"
    >
      <mc-icon name="skip-back" />
    </button>
    <button
      type="button"
      class="play"
      [attr.aria-label]="t(player.isPlaying() ? 'music.pause' : 'music.play')"
      (click)="player.toggle()"
    >
      <mc-icon [name]="player.isPlaying() ? 'pause' : 'play'" />
    </button>
    <button
      type="button"
      [attr.aria-label]="t('music.next')"
      [title]="t('music.next')"
      (click)="player.next()"
    >
      <mc-icon name="skip-forward" />
    </button>
    @if (!compact()) {
      <button
        type="button"
        [attr.aria-pressed]="player.repeat() === 'one'"
        [attr.aria-label]="t('music.repeat.one')"
        [title]="t(player.repeat() === 'one' ? 'music.repeat.one' : 'music.repeat.off')"
        (click)="player.toggleRepeat()"
      >
        <mc-icon name="repeat" />
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    button {
      display: grid;
      place-items: center;
      flex: none;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      color: var(--mc-fg-primary);
      font-size: 22px;
    }
    button:hover {
      background: var(--mc-bg-hover);
    }
    button[aria-pressed='true'] {
      background: var(--mc-bg-selected);
      color: var(--mc-accent-text);
    }
    .play {
      width: 60px;
      height: 60px;
      background: var(--mc-accent-primary);
      color: var(--mc-accent-fg);
      font-size: 26px;
    }
    .play:hover {
      background: var(--mc-accent-hover);
    }
    @media (max-height: 640px) {
      .play {
        width: 48px;
        height: 48px;
        font-size: 22px;
      }
    }
    :host(.is-compact) {
      gap: 2px;
    }
    :host(.is-compact) .play {
      width: 44px;
      height: 44px;
      font-size: 20px;
    }
  `,
  host: { '[class.is-compact]': 'compact()' },
})
export class PlayerTransportContainer {
  protected readonly player = inject(PlayerService);
  private readonly i18n = inject(I18nService);

  /** Leaves only previous, play and next. */
  readonly compact = input(false);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
