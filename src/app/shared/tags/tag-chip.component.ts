import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { resolveTagColor } from '@core/theme/theme-palette';
import { ThemeService } from '@core/theme/theme.service';
import { BgColorDirective } from '@shared/directives/bg-color.directive';

@Component({
  selector: 'mc-tag-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective],
  template: `
    <span
      class="chip"
      [class.small]="size() === 'small'"
      [class.compact]="compact()"
      [class.plain]="plain()"
    >
      @if (dotClickable()) {
        <button
          type="button"
          class="dot dot-btn"
          [mcBgColor]="color()"
          [attr.aria-label]="i18n.t('tags.chip.recolor', { label: label() })"
          [title]="i18n.t('tags.chip.recolor', { label: label() })"
          (click)="dotClick.emit()"
        ></button>
      } @else {
        <span class="dot" [mcBgColor]="color()"></span>
      }
      <span class="label">{{ label() }}</span>
      @if (removable()) {
        <button
          type="button"
          class="remove"
          [attr.aria-label]="i18n.t('tags.chip.remove', { label: label() })"
          (click)="remove.emit()"
        >
          ×
        </button>
      }
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: var(--mc-space-1);
      background: var(--mc-bg-elevated);
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-pill, 999px);
      padding: 2px 8px;
      font-size: var(--mc-font-size-sm);
      color: var(--mc-fg-primary);
      max-width: 100%;
    }
    .chip.small {
      font-size: var(--mc-font-size-xs);
      padding: 1px 6px;
    }
    .chip.compact .label {
      max-width: 9ch;
    }
    .chip.plain {
      gap: 6px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .dot-btn {
      position: relative;
      min-height: 0;
      border: 0;
      padding: 0;
      cursor: pointer;
    }
    /* why: the dot stays 8px like everywhere else; only its hit area grows. */
    .dot-btn::before {
      content: '';
      position: absolute;
      inset: -8px;
    }
    .label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .remove {
      background: transparent;
      border: 0;
      color: var(--mc-fg-muted);
      cursor: pointer;
      min-width: 24px;
      min-height: 24px;
      margin: -4px -6px -4px 0;
      padding: 0;
      font-size: 1em;
      line-height: 1;
    }
    .remove:hover {
      color: var(--mc-danger-text);
    }
  `,
})
export class TagChipComponent {
  readonly tag = input<Tag | null>(null);
  readonly fallbackLabel = input<string>('?');
  readonly size = input<'normal' | 'small'>('normal');
  readonly compact = input<boolean>(false);
  /** Dot plus muted text, no pill — for lists and data columns. */
  readonly plain = input<boolean>(false);
  readonly removable = input<boolean>(false);
  readonly dotClickable = input<boolean>(false);
  readonly remove = output<void>();
  readonly dotClick = output<void>();

  protected readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);

  protected readonly label = computed(() => this.tag()?.label ?? this.fallbackLabel());
  protected readonly color = computed(() => {
    const t = this.tag();
    if (!t) return 'var(--mc-fg-muted)';
    return resolveTagColor(this.theme.resolved(), t);
  });
}
