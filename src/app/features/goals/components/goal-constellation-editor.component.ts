import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { AutofocusDirective } from '@shared/forms/autofocus.directive';
import { IconComponent } from '@shared/icon/icon.component';
import { createMultiSelect } from '@shared/utils/multi-select';

import { type PlacedStep, type Point, linkSteps, placeSteps } from '../models/goal-layout';
import {
  type GoalStep,
  batchToggleStepsDone,
  newGoalStep,
  removeSteps,
} from '../models/goal.types';
import { GoalSelectionToolbarComponent } from './goal-selection-toolbar.component';
import type { StepsEdit } from './goal-steps.component';

interface Box extends Point {
  readonly w: number;
  readonly h: number;
}

const DRAG_THRESHOLD = 4;
const clamp = (n: number): number => Math.max(6, Math.min(94, n));

// The goal's own sky: click an empty spot to add a step there, drag stars, click to mark.
// The same steps are listed, with the same actions, in the data column.
@Component({
  selector: 'mc-goal-constellation-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AutofocusDirective, GoalSelectionToolbarComponent, IconComponent],
  templateUrl: './goal-constellation-editor.component.html',
  styleUrls: ['./goal-star.css', './goal-constellation-editor.component.css'],
})
export class GoalConstellationEditorComponent {
  readonly goalId = input.required<string>();
  readonly steps = input.required<readonly GoalStep[]>();
  readonly editable = input<boolean>(true);
  readonly edit = output<StepsEdit>();

  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly creating = signal<Point | null>(null);
  protected readonly menuId = signal<string | null>(null);
  protected readonly renamingId = signal<string | null>(null);
  protected readonly dragging = signal<(Point & { readonly id: string }) | null>(null);
  protected readonly lasso = signal<Box | null>(null);
  protected readonly selection = createMultiSelect();

  protected readonly stars = computed(() => {
    const drag = this.dragging();
    return placeSteps(this.goalId(), this.steps()).map((s) =>
      drag?.id === s.id ? { ...s, x: drag.x, y: drag.y } : s,
    );
  });
  protected readonly links = computed(() => linkSteps(this.stars()));
  protected readonly menuStar = computed(
    () => this.stars().find((s) => s.id === this.menuId()) ?? null,
  );

  private grab: { id: string; x: number; y: number; from: Point } | null = null;
  private lassoFrom: { at: Point; keep: ReadonlySet<string> } | null = null;
  // why: the browser still fires a click where a drag or a lasso ended.
  private suppressClick = false;

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
  protected nameOf(star: PlacedStep): string {
    return star.title || this.t('goals.steps.placeholder');
  }

  // --- the sky -------------------------------------------------------------

  protected onSkyDown(event: PointerEvent): void {
    this.suppressClick = false;
    // why: on a phone dragging over the sky has to scroll the page.
    if (!this.editable() || event.button !== 0 || event.pointerType !== 'mouse') return;
    if (this.busy()) return;
    this.lassoFrom = {
      at: this.pointOf(event),
      keep: event.shiftKey ? this.selection.selectedIds() : new Set(),
    };
  }

  protected onSkyMove(event: PointerEvent): void {
    if (!this.lassoFrom) return;
    const { at, keep } = this.lassoFrom;
    const p = this.pointOf(event);
    if (!this.lasso()) {
      if (Math.hypot(p.x - at.x, p.y - at.y) < 2) return;
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
    }
    const box = {
      x: Math.min(at.x, p.x),
      y: Math.min(at.y, p.y),
      w: Math.abs(p.x - at.x),
      h: Math.abs(p.y - at.y),
    };
    this.lasso.set(box);
    const inside = this.stars().filter(
      (s) => s.x >= box.x && s.x <= box.x + box.w && s.y >= box.y && s.y <= box.y + box.h,
    );
    this.selection.setSelected([...keep, ...inside.map((s) => s.id)]);
  }

  protected onSkyUp(): void {
    this.suppressClick = this.lasso() !== null;
    this.lassoFrom = null;
    this.lasso.set(null);
  }

  protected onSkyClick(event: MouseEvent): void {
    if (this.dropped() || !this.editable()) return;
    if (this.selection.count() > 0 || this.busy()) {
      this.dismiss();
      return;
    }
    // why: Enter or Space on the focused sky arrives as a click without a position.
    const p = event.detail === 0 ? { x: 50, y: 50 } : this.pointOf(event);
    this.creating.set({ x: clamp(p.x), y: clamp(p.y) });
  }

  protected create(raw: string): void {
    const at = this.creating();
    if (!at) return;
    this.creating.set(null);
    const title = raw.trim();
    if (!title) return;
    const step = newGoalStep(title, at.x, at.y);
    this.edit.emit((steps) => [...steps, step]);
  }

  // --- the stars -----------------------------------------------------------

  protected onStarDown(event: PointerEvent, star: PlacedStep): void {
    this.suppressClick = false;
    if (!this.editable() || event.button !== 0) return;
    this.grab = { id: star.id, x: event.clientX, y: event.clientY, from: star };
  }

  protected onStarMove(event: PointerEvent): void {
    const grab = this.grab;
    if (!grab) return;
    const dx = event.clientX - grab.x;
    const dy = event.clientY - grab.y;
    if (!this.dragging()) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      (event.currentTarget as Element).setPointerCapture(event.pointerId);
    }
    const sky = this.host.getBoundingClientRect();
    this.dragging.set({
      id: grab.id,
      x: clamp(grab.from.x + (dx / sky.width) * 100),
      y: clamp(grab.from.y + (dy / sky.height) * 100),
    });
  }

  protected onStarUp(): void {
    const drag = this.dragging();
    this.cancelDrag();
    if (!drag) return;
    this.suppressClick = true;
    const { id, x, y } = drag;
    this.edit.emit((steps) => steps.map((s) => (s.id === id ? { ...s, x, y } : s)));
  }

  protected cancelDrag(): void {
    this.grab = null;
    this.dragging.set(null);
  }

  protected onStarClick(event: MouseEvent, id: string): void {
    if (this.dropped() || !this.editable()) return;
    if (event.shiftKey) this.selection.toggle(id);
    else this.toggle(id);
  }

  protected onStarMenu(event: MouseEvent, id: string): void {
    if (!this.editable()) return;
    event.preventDefault();
    this.menuId.set(this.menuId() === id ? null : id);
  }

  protected toggle(id: string): void {
    this.menuId.set(null);
    this.edit.emit((steps) => steps.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  }

  protected startRename(id: string): void {
    this.menuId.set(null);
    this.renamingId.set(id);
  }

  protected rename(id: string, raw: string): void {
    if (this.renamingId() !== id) return;
    this.renamingId.set(null);
    const title = raw.trim();
    if (title) this.edit.emit((steps) => steps.map((s) => (s.id === id ? { ...s, title } : s)));
  }

  protected remove(id: string): void {
    this.menuId.set(null);
    this.edit.emit((steps) => steps.filter((s) => s.id !== id));
  }

  // --- several at once -----------------------------------------------------

  protected toggleSelected(): void {
    const ids = this.selection.selectedIds();
    this.edit.emit((steps) => batchToggleStepsDone(steps, ids));
    this.selection.clear();
  }

  protected removeSelected(): void {
    const ids = this.selection.selectedIds();
    this.edit.emit((steps) => removeSteps(steps, ids));
    this.selection.clear();
  }

  protected dismiss(): void {
    this.selection.clear();
    this.creating.set(null);
    this.menuId.set(null);
    this.renamingId.set(null);
  }

  private busy(): boolean {
    return this.creating() !== null || this.menuId() !== null || this.renamingId() !== null;
  }

  private dropped(): boolean {
    const was = this.suppressClick;
    this.suppressClick = false;
    return was;
  }

  private pointOf(event: MouseEvent): Point {
    const r = this.host.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * 100,
      y: ((event.clientY - r.top) / r.height) * 100,
    };
  }
}
