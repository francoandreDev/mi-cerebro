import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';

import {
  type PlacedStep,
  type Point,
  SHAPE_WIDTH,
  SKY_ROW_HEIGHT,
  constellationShape,
  layoutSky,
} from '../models/goal-layout';
import type { GoalView } from '../models/goal-view';

const DUST = Array.from({ length: 60 }, (_, i) => ({
  x: ((i * 137) % 640) / 6.4,
  y: ((i * 211) % 640) / 6.4,
  bright: i % 4 === 0,
}));

const DRAG_THRESHOLD = 5;

@Component({
  selector: 'mc-goal-sky',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  templateUrl: './goal-sky.component.html',
  styleUrls: ['./goal-star.css', './goal-sky.component.css'],
})
export class GoalSkyComponent {
  readonly goals = input.required<readonly GoalView[]>();
  readonly selectedId = input<string | null>(null);
  /** Goals left out by the filter: shown dimmed, so the sky keeps its shape. */
  readonly dimmed = input<ReadonlySet<string>>(new Set());

  readonly chosen = output<string>();
  readonly opened = output<string>();
  readonly stepToggled = output<{ readonly goalId: string; readonly stepId: string }>();
  readonly moved = output<{ readonly goalId: string; readonly center: Point }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly i18n = inject(I18nService);
  private readonly size = signal({ width: 600, height: 0 });

  protected readonly dust = DUST;
  protected readonly shapeWidth = SHAPE_WIDTH;
  protected readonly layout = computed(() =>
    layoutSky(
      this.goals().map((v) => v.goal),
      this.size().width,
      this.size().height,
    ),
  );
  protected readonly minHeight = computed(() => this.layout().rows * SKY_ROW_HEIGHT);
  protected readonly dragging = signal<{ readonly id: string; readonly at: Point } | null>(null);
  private readonly shapes = computed(
    () =>
      new Map(this.goals().map((v) => [v.goal.id, constellationShape(v.goal.id, v.goal.steps)])),
  );
  protected readonly items = computed(() =>
    this.goals().flatMap((view) => {
      const id = view.goal.id;
      const shape = this.shapes().get(id);
      const center = this.layout().centers.get(id);
      if (!shape || !center) return [];
      const drag = this.dragging();
      return [{ id, view, shape, at: drag?.id === id ? drag.at : center }];
    }),
  );

  private grab: { id: string; x: number; y: number; from: Point } | null = null;
  private suppressClick = false;

  constructor() {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry)
        this.size.set({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(this.host);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  protected t(key: TranslationKey, params?: Record<string, string>): string {
    return this.i18n.t(key, params);
  }

  protected starLabel(view: GoalView, star: PlacedStep): string {
    if (star.id === '') return this.t('goals.wall.openAria', { title: view.title });
    return this.t(star.done ? 'goals.wall.toggleStepUndone' : 'goals.wall.toggleStepDone', {
      step: star.title || this.t('goals.steps.placeholder'),
      goal: view.title,
    });
  }

  protected onGrab(event: PointerEvent, id: string, from: Point): void {
    this.suppressClick = false;
    if (event.button !== 0) return;
    // why: on a phone the names must let the page scroll; only the stars drag there.
    const onStar = (event.target as Element).closest('.star') !== null;
    if (event.pointerType !== 'mouse' && !onStar) return;
    this.grab = { id, x: event.clientX, y: event.clientY, from };
  }

  protected onMove(event: PointerEvent): void {
    const grab = this.grab;
    if (!grab) return;
    const dx = event.clientX - grab.x;
    const dy = event.clientY - grab.y;
    if (!this.dragging()) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
    }
    const sky = this.host.getBoundingClientRect();
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const keep = (value: number, half: number): number =>
      Math.max(half, Math.min(100 - half, value));
    this.dragging.set({
      id: grab.id,
      at: {
        x: keep(grab.from.x + (dx / sky.width) * 100, (box.width / sky.width) * 50),
        y: keep(grab.from.y + (dy / sky.height) * 100, (box.height / sky.height) * 50),
      },
    });
  }

  protected onRelease(): void {
    const drag = this.dragging();
    this.grab = null;
    this.dragging.set(null);
    if (!drag) return;
    // why: the browser still fires a click where the drag ended.
    this.suppressClick = true;
    this.moved.emit({ goalId: drag.id, center: drag.at });
  }

  protected onCancel(): void {
    this.grab = null;
    this.dragging.set(null);
  }

  protected onName(event: MouseEvent, id: string): void {
    if (this.dropped()) return;
    if (event.shiftKey) this.opened.emit(id);
    else this.chosen.emit(id);
  }

  // why: the first click on a constellation only picks it — steps are lit once you can
  //      read, in the panel, which step each star is.
  protected onStar(event: MouseEvent, id: string, stepId: string): void {
    if (this.dropped()) return;
    if (event.shiftKey) this.opened.emit(id);
    else if (this.selectedId() !== id) this.chosen.emit(id);
    else if (stepId === '') this.opened.emit(id);
    else this.stepToggled.emit({ goalId: id, stepId });
  }

  private dropped(): boolean {
    const was = this.suppressClick;
    this.suppressClick = false;
    return was;
  }
}
