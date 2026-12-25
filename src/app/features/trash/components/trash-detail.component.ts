import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { TrashEntry, TrashPreview } from '@core/trash/trash.types';
import { IconComponent } from '@shared/icon/icon.component';
import { McDatePipe } from '@shared/pipes/mc-date.pipe';

export interface TrashPreviewState {
  readonly status: 'loading' | 'ready' | 'missing';
  readonly preview: TrashPreview | null;
  readonly thumbUrls: readonly string[];
}

@Component({
  selector: 'mc-trash-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  imports: [IconComponent, McDatePipe],
  templateUrl: './trash-detail.component.html',
  styleUrl: './trash-detail.component.css',
})
export class TrashDetailComponent {
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly entry = input.required<TrashEntry>();
  readonly title = input.required<string>();
  readonly state = input.required<TrashPreviewState>();
  readonly closed = output<void>();
  readonly restore = output<void>();
  readonly purge = output<void>();

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected kindLabel(): string {
    return this.i18n.t(`trash.kind.${this.entry().kind}` as TranslationKey);
  }

  protected factLabel(key: string): string {
    return this.i18n.t(key as TranslationKey);
  }

  protected factValue(value: string): string {
    return value.startsWith('trash.preview.status.') ? this.factLabel(value) : value;
  }

  protected onBackdrop(event: Event): void {
    if (event.target === this.dialog().nativeElement) this.closed.emit();
  }
}
