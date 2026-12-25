import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { ChangeKind } from '@core/versioning/change-summary';
import type { MergeChoice, MergeStatus } from '@core/versioning/merge.types';
import type { ChangePair } from '@core/versioning/readable-diff';
import { entityKindIcon } from '@shared/entity-cards/entity-kind-icon';
import { IconComponent } from '@shared/icon/icon.component';
import { SegmentedComponent, type SegmentedOption } from '@shared/ui/segmented.component';

export interface MergeRow {
  readonly filepath: string;
  readonly kind: ChangeKind;
  readonly status: MergeStatus;
  readonly title: string;
  /** `before` is the receiving side, `after` the one that brings the change. */
  readonly pairs: readonly ChangePair[];
}

const KIND_ICON: Partial<Record<ChangeKind, string>> = { chapter: 'book', music: 'track' };

@Component({
  selector: 'mc-merge-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, SegmentedComponent],
  template: `
    <header>
      <mc-icon [name]="icon()" aria-hidden="true" />
      <div class="heading">
        <h3 class="mc-ellipsis">{{ row().title }}</h3>
        <p>{{ statusText() }}</p>
      </div>
      <mc-segmented
        data-tutorial="merge-file-choice"
        [label]="i18n.t('backup.merge.choice', { title: row().title })"
        [options]="options()"
        [value]="choice()"
        (valueChange)="choose.emit($event === 'from' ? 'from' : 'into')"
      />
    </header>
    @for (pair of row().pairs; track $index) {
      <div class="pair">
        @if (row().status !== 'only-in-from') {
          <p class="side">
            <strong>{{ intoName() }}</strong>
            @if (pair.label) {
              <span class="label">{{ pair.label }}</span>
            }
            {{ pair.before ?? i18n.t('backup.history.nothing') }}
          </p>
        }
        @if (row().status !== 'only-in-into') {
          <p class="side">
            <strong>{{ fromName() }}</strong>
            @if (pair.label) {
              <span class="label">{{ pair.label }}</span>
            }
            {{ pair.after ?? i18n.t('backup.history.nothing') }}
          </p>
        }
      </div>
    } @empty {
      @if (row().status === 'modified') {
        <p class="muted">{{ i18n.t('backup.merge.details') }}</p>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
      border: 1px solid var(--mc-border-default);
      border-radius: 10px;
      background: var(--mc-bg-surface);
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    header > mc-icon {
      flex: none;
      color: var(--mc-fg-muted);
      font-size: 20px;
    }
    .heading {
      flex: 1 1 200px;
      min-width: 0;
    }
    h3 {
      font-size: 16px;
      font-weight: 600;
    }
    header p,
    .muted,
    .label {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    .pair {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
    }
    .side {
      padding: 12px 14px;
      border-radius: 8px;
      background: var(--mc-bg-base);
      font-size: 15px;
      line-height: 1.6;
      white-space: pre-line;
      overflow-wrap: anywhere;
    }
    .side strong {
      display: block;
      font-size: 13px;
    }
    .label::after {
      content: ':';
    }
  `,
})
export class MergeRowComponent {
  protected readonly i18n = inject(I18nService);

  readonly row = input.required<MergeRow>();
  readonly choice = input.required<MergeChoice>();
  readonly fromName = input.required<string>();
  readonly intoName = input.required<string>();
  readonly choose = output<'from' | 'into'>();

  protected readonly icon = computed(() => {
    const kind = this.row().kind;
    return entityKindIcon(KIND_ICON[kind] ?? kind);
  });

  protected readonly statusText = computed(() => {
    const status = this.row().status;
    if (status === 'modified') return this.i18n.t('backup.merge.modified');
    return status === 'only-in-from'
      ? this.i18n.t('backup.merge.onlyFrom', { name: this.fromName() })
      : this.i18n.t('backup.merge.onlyInto', { name: this.fromName() });
  });

  protected readonly options = computed<readonly SegmentedOption[]>(() => {
    const [from, into] = (
      {
        modified: ['backup.merge.take', 'backup.merge.keep'],
        'only-in-from': ['backup.merge.add', 'backup.merge.dontAdd'],
        'only-in-into': ['backup.merge.remove', 'backup.merge.preserve'],
      } as const
    )[this.row().status];
    return [
      { value: 'from', label: this.i18n.t(from) },
      { value: 'into', label: this.i18n.t(into) },
    ];
  });
}
