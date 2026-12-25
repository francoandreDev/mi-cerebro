import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import type { Bucket } from '../services/task-buckets';

// A column of the garden: title, tasks and a strip of soil. As a list section it
// drops the box and the soil but stays a drop target.
@Component({
  selector: 'mc-planter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="planter"
      [class.over]="dragOver()"
      [attr.aria-label]="title()"
      (dragover)="onDragOver($event)"
      (dragenter)="dragEnter.emit()"
      (dragleave)="dragLeave.emit()"
      (drop)="onDrop($event)"
    >
      <div class="bed">
        <h2 class="mc-section-title">
          {{ title() }} <span class="mc-count">{{ count() }}</span>
        </h2>
        @if (count() === 0) {
          <p class="empty">{{ emptyLabel() }}</p>
        }
        <ng-content />
      </div>
      @if (!flat()) {
        <div class="soil" [class]="soil()"><ng-content select="[soil]" /></div>
      }
    </section>
  `,
  styleUrl: './planter.component.css',
  host: { '[class.flat]': 'flat()', '[class.wide]': "bucket() === 'today'" },
})
export class PlanterComponent {
  readonly bucket = input.required<Bucket>();
  readonly title = input.required<string>();
  readonly emptyLabel = input.required<string>();
  readonly count = input<number>(0);
  readonly dragOver = input<boolean>(false);
  readonly flat = input<boolean>(false);

  readonly dragEnter = output<void>();
  readonly dragLeave = output<void>();
  readonly dropped = output<void>();

  protected readonly soil = computed(() => `soil soil--${this.bucket()}`);

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dropped.emit();
  }
}
