import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { IconComponent } from '@shared/icon/icon.component';

export interface TagListRow {
  readonly tag: Tag;
  readonly color: string;
  readonly count: number;
  /** Bar length relative to the most used tag, 0-100. */
  readonly percent: number;
}

export interface TagListSwatch {
  readonly id: string;
  readonly hex: string;
}

@Component({
  selector: 'mc-tag-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BgColorDirective, IconComponent],
  templateUrl: './tag-list.component.html',
  styleUrl: './tag-list.component.css',
})
export class TagListComponent {
  readonly rows = input.required<readonly TagListRow[]>();
  readonly selectedId = input.required<string | null>();
  readonly swatches = input.required<readonly TagListSwatch[]>();
  readonly recolor = output<{ readonly id: string; readonly swatchId: string | null }>();

  private readonly i18n = inject(I18nService);
  protected readonly recoloringId = signal<string | null>(null);

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected toggleRecolor(id: string): void {
    this.recoloringId.update((current) => (current === id ? null : id));
  }

  protected pick(id: string, swatchId: string | null): void {
    this.recoloringId.set(null);
    this.recolor.emit({ id, swatchId });
  }
}
