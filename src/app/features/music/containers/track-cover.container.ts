import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';

import { CoverUrlsService } from '../services/cover-urls.service';

/** Cover art with a note as fallback. The host's width and height set its size. */
@Component({
  selector: 'mc-track-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @if (url(); as src) {
      <img [src]="src" alt="" draggable="false" />
    } @else {
      <mc-icon name="music-notes" />
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      flex: none;
      overflow: hidden;
      border-radius: 6px;
      background: var(--mc-bg-elevated);
      color: var(--mc-fg-muted);
      font-size: 22px;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class TrackCoverContainer {
  private readonly covers = inject(CoverUrlsService);

  readonly path = input.required<string | null | undefined>();
  protected readonly url = computed(() => this.covers.urlFor(this.path()));

  constructor() {
    effect(() => {
      const path = this.path();
      if (path) untracked(() => void this.covers.load(path));
    });
  }
}
