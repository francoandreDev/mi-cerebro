import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { ThemeService } from '@core/theme/theme.service';

import {
  BASS_BIN_RANGE,
  BASS_COOLDOWN_MS,
  INNER_RING,
  OUTER_RING,
  advanceRipples,
  bandAverage,
  decideRipple,
  ema,
  ringRadii,
  spectrumBands,
  timeDomainPeak,
  type Ripple,
} from './resonant-surface.audio';
import { drawRing, drawRipples } from './resonant-surface.draw';
import { TrackCoverContainer } from './track-cover.container';

const SILENCE = {
  inner: ringRadii([0], 0, INNER_RING),
  outer: ringRadii([0], 0, OUTER_RING),
} as const;

/** The cover, ringed by two lines that move with the real sound of the player. */
@Component({
  selector: 'mc-resonant-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TrackCoverContainer],
  template: `
    <div
      class="surface"
      role="img"
      [attr.aria-label]="t('music.surface.aria')"
      [title]="t('music.surface.volumeNote')"
    >
      <canvas #canvas></canvas>
      <mc-track-cover [path]="coverPath()" />
    </div>
  `,
  styles: `
    :host {
      display: block;
      container-type: size;
    }
    .surface {
      position: relative;
      display: grid;
      place-items: center;
      height: 100%;
    }
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    mc-track-cover {
      width: 64cqmin;
      height: 64cqmin;
      border-radius: 50%;
      font-size: 18cqmin;
    }
  `,
})
export class ResonantSurfaceContainer {
  private readonly player = inject(PlayerService);
  private readonly theme = inject(ThemeService);
  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  readonly coverPath = input<string | null | undefined>(null);

  private readonly reducedMotion = signal(false);
  private ctx: CanvasRenderingContext2D | null = null;
  private timeBuf = new Uint8Array(0);
  private freqBuf = new Uint8Array(0);
  private ripples: Ripple[] = [];
  private rafId: number | null = null;
  private lastFrameAt = 0;
  private lastRippleAt = 0;
  private bassEMA = 0;
  private accent = 'currentColor';

  constructor() {
    const destroyRef = inject(DestroyRef);
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = (): void => this.reducedMotion.set(query.matches);
    syncMotion();
    query.addEventListener('change', syncMotion);

    effect(() => {
      this.theme.resolved();
      this.ctx = this.canvasRef().nativeElement.getContext('2d');
      const analyser = this.player.analyser();
      this.stopLoop();
      if (analyser !== null && this.player.isPlaying() && !this.reducedMotion()) {
        this.startLoop(analyser);
      }
    });

    const resize = new ResizeObserver(() => {
      this.resizeCanvas();
      if (this.rafId === null) this.drawSilence();
    });
    resize.observe(this.host);
    destroyRef.onDestroy(() => {
      resize.disconnect();
      query.removeEventListener('change', syncMotion);
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  private startLoop(analyser: AnalyserNode): void {
    this.timeBuf = new Uint8Array(analyser.fftSize);
    this.freqBuf = new Uint8Array(analyser.frequencyBinCount);
    this.lastFrameAt = performance.now();
    const tick = (now: number): void => {
      const dt = Math.min(0.05, (now - this.lastFrameAt) / 1000);
      this.lastFrameAt = now;
      this.drawFrame(analyser, dt, now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.ripples = [];
    this.bassEMA = 0;
    this.accent = getComputedStyle(this.host).getPropertyValue('--mc-accent-primary').trim();
    this.drawSilence();
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(this.host.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(this.host.clientHeight * dpr));
  }

  private drawFrame(analyser: AnalyserNode, dt: number, now: number): void {
    analyser.getByteTimeDomainData(this.timeBuf);
    analyser.getByteFrequencyData(this.freqBuf);
    const bass = bandAverage(this.freqBuf, BASS_BIN_RANGE);
    this.bassEMA = ema(this.bassEMA, bass);
    if (now - this.lastRippleAt >= BASS_COOLDOWN_MS) {
      const ripple = decideRipple(bass, this.bassEMA);
      if (ripple !== null) {
        this.ripples.push(ripple);
        this.lastRippleAt = now;
      }
    }
    this.ripples = advanceRipples(this.ripples, dt);
    const peak = timeDomainPeak(this.timeBuf);
    this.draw(
      ringRadii(spectrumBands(this.freqBuf, 8), peak, INNER_RING),
      ringRadii(spectrumBands(this.freqBuf, 5), peak, OUTER_RING),
    );
  }

  private drawSilence(): void {
    this.draw(SILENCE.inner, SILENCE.outer);
  }

  private draw(inner: readonly number[], outer: readonly number[]): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width, height } = ctx.canvas;
    const side = Math.min(width, height);
    const scale = side / 300;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    drawRipples(ctx, side, this.ripples, this.accent, scale);
    drawRing(ctx, side, outer, { color: this.accent, alpha: 0.35, width: 1.5 * scale });
    drawRing(ctx, side, inner, { color: this.accent, alpha: 1, width: 2 * scale });
    ctx.restore();
  }
}
