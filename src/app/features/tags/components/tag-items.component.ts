import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { routeFor } from '@core/search/kind-routes';
import type { TaggedItemKind } from '@core/tags/tagged-item.types';
import { entityKindIcon } from '@shared/entity-cards/entity-kind-icon';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';
import { CheckButtonComponent } from '@shared/ui/check-button.component';

import type { TagItemGroup, TagItemRow } from '../utils/tag-groups';

const GROUP_TITLE: Readonly<Record<TaggedItemKind, TranslationKey>> = {
  note: 'notes.title',
  task: 'tasks.title',
  goal: 'goals.title',
  list: 'lists.title',
  writing: 'writings.title',
  book: 'books.title',
  image: 'images.title',
  file: 'files.title',
  track: 'music.library',
  playlist: 'music.playlists',
  reminder: 'reminders.title',
};

// Everything that carries one tag, as plain rows grouped by kind.
@Component({
  selector: 'mc-tag-items',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, CheckButtonComponent],
  template: `
    @for (group of groups(); track group.kind) {
      <section>
        <h3 class="mc-section-title">
          {{ t(titleOf(group.kind)) }} <span class="mc-count">{{ group.rows.length }}</span>
        </h3>
        <ul>
          @for (row of group.rows; track row.id) {
            <li class="row" [class.done]="row.done">
              @if (row.done !== null) {
                <mc-check-button
                  class="check"
                  [checked]="row.done"
                  [label]="t('tags.group.markDone', { title: nameOf(row) })"
                  (toggled)="toggleTask.emit({ id: row.id, done: $event })"
                />
              } @else {
                <mc-icon [name]="iconOf(row.kind)" />
              }
              <a class="title" [routerLink]="routeOf(row)">{{ nameOf(row) }}</a>
              @if (row.detail) {
                <span class="detail">{{ row.detail }}</span>
              }
              @if (row.when) {
                <span class="when" [class.overdue]="row.overdue">{{ row.when }}</span>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styleUrl: './tag-items.component.css',
})
export class TagItemsComponent {
  readonly groups = input.required<readonly TagItemGroup[]>();
  readonly toggleTask = output<{ readonly id: string; readonly done: boolean }>();

  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected titleOf(kind: TaggedItemKind): TranslationKey {
    return GROUP_TITLE[kind];
  }

  protected iconOf(kind: TaggedItemKind): IconName {
    return entityKindIcon(kind);
  }

  protected nameOf(row: TagItemRow): string {
    return row.title || this.t('notes.untitledTitle');
  }

  protected routeOf(row: TagItemRow): readonly string[] {
    return routeFor(row.kind, row.id, row.title);
  }
}
