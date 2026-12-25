import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { IconComponent } from '@shared/icon/icon.component';

export interface CollectionCard {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly color: string;
  readonly link: readonly string[];
  /** Has a connection with the open collection. */
  readonly linked: boolean;
}

@Component({
  selector: 'mc-collection-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BgColorDirective, IconComponent],
  template: `
    <ul [attr.aria-label]="t('files.collections')">
      @for (card of cards(); track card.id) {
        <li
          draggable="true"
          [class.selected]="card.id === selectedId()"
          [class.dragging]="draggingId() === card.id"
          [class.drop-target]="targetId() === card.id"
          (dragstart)="onDragStart($event, card.id)"
          (dragover)="onDragOver($event, card.id)"
          (dragleave)="targetId.set(null)"
          (drop)="onDrop($event, card.id)"
          (dragend)="onDragEnd()"
        >
          <span class="binder" aria-hidden="true" [mcBgColor]="card.color"></span>
          <div class="text">
            <a
              class="mc-ellipsis"
              draggable="false"
              [routerLink]="card.link"
              [attr.aria-current]="card.id === selectedId() ? 'true' : null"
              >{{ card.title }}</a
            >
            <span class="summary">{{ card.summary }}</span>
          </div>
          @if (card.linked) {
            <span class="linked" role="img" [attr.aria-label]="t('files.collection.linked')">
              <mc-icon name="link-simple" [title]="t('files.collection.linked')" />
            </span>
          }
        </li>
      }
    </ul>
  `,
  styleUrl: './collection-list.component.css',
})
export class CollectionListComponent {
  readonly cards = input.required<readonly CollectionCard[]>();
  readonly selectedId = input.required<string | null>();
  /** Which card is being dragged, so the page can accept it on a folder. */
  readonly dragChange = output<string | null>();
  readonly connect = output<{ readonly from: string; readonly to: string }>();

  private readonly i18n = inject(I18nService);
  protected readonly draggingId = signal<string | null>(null);
  protected readonly targetId = signal<string | null>(null);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onDragStart(event: DragEvent, id: string): void {
    event.dataTransfer?.setData('text/plain', id);
    this.draggingId.set(id);
    this.dragChange.emit(id);
  }

  protected onDragOver(event: DragEvent, id: string): void {
    const dragging = this.draggingId();
    if (dragging === null || dragging === id) return;
    event.preventDefault();
    this.targetId.set(id);
  }

  protected onDrop(event: DragEvent, to: string): void {
    const from = this.draggingId();
    this.onDragEnd();
    if (from === null || from === to) return;
    event.preventDefault();
    this.connect.emit({ from, to });
  }

  protected onDragEnd(): void {
    this.draggingId.set(null);
    this.targetId.set(null);
    this.dragChange.emit(null);
  }
}
