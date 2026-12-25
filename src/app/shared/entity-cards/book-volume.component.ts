import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { bookColor, seedHash } from './book-color';

type Density = 'normal' | 'compact' | 'micro';

const SCALE: Readonly<Record<Density, number>> = { normal: 1, compact: 0.8, micro: 0.24 };
const TALLNESS_HEIGHT = { short: 180, medium: 200, tall: 220 } as const;
// why: Crimson Pro semibold averages half an em per letter; the rest is the room
//      the two bands take.
const LETTER_WIDTH = 7.6;
const BANDS_HEIGHT = 40;

// A book seen from its spine: grows wider with its chapters and as tall as its
// title needs. The cover face only shows while `.opening` turns the slot around.
@Component({
  selector: 'mc-book-volume',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="volume" [attr.data-density]="density()">
      <div class="cover" aria-hidden="true">{{ displayTitle() }}</div>
      <div class="spine">
        <span class="band"></span>
        @if (density() !== 'micro') {
          <span class="title">{{ displayTitle() }}</span>
        }
        <span class="band"></span>
      </div>
    </div>
  `,
  styleUrl: './book-volume.component.css',
  host: {
    '[attr.title]': 'null',
    '[style.--mc-vol-bg]': 'color()',
    '[style.--mc-vol-h]': 'height() + "px"',
    '[style.--mc-vol-w]': 'thickness() + "px"',
  },
})
export class BookVolumeComponent {
  readonly bookId = input.required<string>();
  readonly title = input<string>('');
  readonly untitledLabel = input<string>('Sin título');
  /** Leave it out to let each book have its own height. */
  readonly tallness = input<keyof typeof TALLNESS_HEIGHT | null>(null);
  readonly chapterCount = input<number>(0);
  readonly accent = input<string | null>(null);
  readonly density = input<Density>('normal');

  protected readonly displayTitle = computed(() => this.title() || this.untitledLabel());
  protected readonly color = computed(() => bookColor(this.bookId(), this.accent()));
  protected readonly height = computed(() => {
    const fixed = this.tallness();
    const own = 175 + (seedHash(this.bookId()) % 10) * 5;
    const needed = BANDS_HEIGHT + this.displayTitle().length * LETTER_WIDTH;
    const base = fixed ? TALLNESS_HEIGHT[fixed] : Math.min(220, Math.max(own, needed));
    return Math.round(base * SCALE[this.density()]);
  });
  protected readonly thickness = computed(() => {
    const base = Math.min(64, Math.max(42, 40 + this.chapterCount() * 2));
    return Math.round(base * SCALE[this.density()]);
  });
}
