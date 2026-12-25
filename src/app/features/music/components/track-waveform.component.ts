import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { formatSeconds } from '../utils/music-format';
import { waveformPath } from '../utils/waveform-bars';

const STEP_S = 5;
const PAGE_S = 10;
const BAR_PITCH_PX = 3.8;

/** Waveform that doubles as the seek slider. The host's height sets its size. */
@Component({
  selector: 'mc-track-waveform',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.viewBox]="'0 0 ' + bars() + ' 60'"
      preserveAspectRatio="none"
      aria-hidden="true"
      [class.loading]="status() === 'loading'"
    >
      <path [attr.d]="path()" />
      <path class="past" [attr.d]="path()" [style.clip-path]="clip()" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      height: 56px;
      border-radius: 4px;
      cursor: pointer;
      touch-action: pan-y;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
    path {
      fill: none;
      stroke: color-mix(in srgb, var(--mc-fg-muted) 50%, transparent);
      stroke-width: 2.3px;
      stroke-linecap: round;
      vector-effect: non-scaling-stroke;
    }
    .past {
      stroke: var(--mc-accent-primary);
    }
    .loading {
      opacity: 0.6;
    }
  `,
  host: {
    role: 'slider',
    tabindex: '0',
    'aria-valuemin': '0',
    '[attr.aria-label]': 'label()',
    '[attr.aria-valuemax]': 'rounded(duration())',
    '[attr.aria-valuenow]': 'rounded(currentTime())',
    '[attr.aria-valuetext]': 'valueText()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'dragging = false',
    '(pointercancel)': 'dragging = false',
    '(keydown)': 'onKey($event)',
  },
})
export class TrackWaveformComponent {
  readonly label = input.required<string>();
  readonly peaks = input<Float32Array | null>(null);
  readonly currentTime = input<number>(0);
  readonly duration = input<number>(0);
  readonly status = input<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  readonly seek = output<number>();

  private readonly width = signal(365);
  // why: a fixed count would merge into a solid block in the narrow bottom bar.
  protected readonly bars = computed(() =>
    Math.min(200, Math.max(16, Math.round(this.width() / BAR_PITCH_PX))),
  );
  protected readonly path = computed(() => waveformPath(this.peaks(), this.bars()));
  protected readonly clip = computed(() => {
    const total = this.duration();
    const ratio = total > 0 ? Math.min(1, Math.max(0, this.currentTime() / total)) : 0;
    return `inset(0 ${((1 - ratio) * 100).toFixed(2)}% 0 0)`;
  });
  protected readonly valueText = computed(
    () => `${formatSeconds(this.currentTime())} / ${formatSeconds(this.duration())}`,
  );

  protected dragging = false;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const resize = new ResizeObserver(() => this.width.set(this.host.clientWidth));
    resize.observe(this.host);
    inject(DestroyRef).onDestroy(() => resize.disconnect());
  }

  protected rounded(seconds: number): number {
    return Number.isFinite(seconds) ? Math.round(seconds) : 0;
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    this.dragging = true;
    this.host.setPointerCapture(event.pointerId);
    this.seekToPointer(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.dragging) this.seekToPointer(event);
  }

  protected onKey(event: KeyboardEvent): void {
    const now = this.currentTime();
    const targets: Record<string, number> = {
      ArrowRight: now + STEP_S,
      ArrowUp: now + STEP_S,
      ArrowLeft: now - STEP_S,
      ArrowDown: now - STEP_S,
      PageUp: now + PAGE_S,
      PageDown: now - PAGE_S,
      Home: 0,
      End: this.duration(),
    };
    const target = targets[event.key];
    if (target === undefined || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    this.emitSeek(target);
  }

  private seekToPointer(event: PointerEvent): void {
    const box = this.host.getBoundingClientRect();
    if (box.width <= 0) return;
    this.emitSeek(((event.clientX - box.left) / box.width) * this.duration());
  }

  private emitSeek(seconds: number): void {
    const total = this.duration();
    if (!Number.isFinite(total) || total <= 0) return;
    this.seek.emit(Math.min(total, Math.max(0, seconds)));
  }
}
