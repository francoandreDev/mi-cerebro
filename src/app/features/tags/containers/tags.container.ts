import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { SettingsService } from '@core/settings/settings.service';
import type { Tag } from '@core/tags/tag.types';
import { TaggedItemsService } from '@core/tags/tagged-items.service';
import { TagsAdminService } from '@core/tags/tags-admin.service';
import { TagsService } from '@core/tags/tags.service';
import { TAG_SWATCHES, resolveTagColor, tagHexFor } from '@core/theme/theme-palette';
import { ThemeService } from '@core/theme/theme.service';
import { TutorialService } from '@core/tutorials/tutorial.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { AutofocusDirective } from '@shared/forms/autofocus.directive';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { shortDate } from '@shared/utils/short-date';

import { TagItemsComponent } from '../components/tag-items.component';
import { TagListComponent, type TagListRow } from '../components/tag-list.component';
import { groupTagItems, summarizeGroups, type TagRowContext } from '../utils/tag-groups';
import { registerTagsOrganizeTutorial } from './tags-organize.tutorial';
import { registerTagsTutorial } from './tags.tutorial';

const norm = (s: string): string => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();

@Component({
  selector: 'mc-tags',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    AutofocusDirective,
    ConfirmDialogComponent,
    EmptyStateComponent,
    IconComponent,
    MenuButtonComponent,
    PageHeaderComponent,
    TagItemsComponent,
    TagListComponent,
    TextFieldComponent,
  ],
  templateUrl: './tags.container.html',
  styleUrl: './tags.container.css',
})
export class TagsContainer {
  private readonly tagsService = inject(TagsService);
  private readonly admin = inject(TagsAdminService);
  private readonly taggedItems = inject(TaggedItemsService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);
  private readonly settings = inject(SettingsService);
  private readonly router = inject(Router);

  readonly id = input<string | undefined>(undefined);

  protected readonly query = signal('');
  protected readonly renaming = signal(false);
  protected readonly busy = signal(false);
  protected readonly confirm = new ConfirmController();

  protected readonly total = computed(() => this.tagsService.tags().length);

  private readonly allRows = computed<readonly TagListRow[]>(() => {
    const counts = new Map<string, number>();
    for (const item of this.taggedItems.allItems()) {
      for (const id of item.summary.tags) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const max = Math.max(1, ...counts.values());
    return this.tagsService
      .tags()
      .map((tag) => {
        const count = counts.get(tag.id) ?? 0;
        const color = resolveTagColor(this.theme.resolved(), tag);
        return { tag, color, count, percent: (count / max) * 100 };
      })
      .sort((a, b) => b.count - a.count || a.tag.label.localeCompare(b.tag.label, 'es'));
  });
  protected readonly rows = computed(() => {
    const q = norm(this.query());
    return q === '' ? this.allRows() : this.allRows().filter((r) => norm(r.tag.label).includes(q));
  });

  // why: with no tag in the URL the page opens the most used one, so the right
  //      side is never blank on a wide screen.
  protected readonly selected = computed<Tag | null>(() => {
    const id = this.id();
    if (id) return this.tagsService.byId(id) ?? null;
    return this.rows()[0]?.tag ?? null;
  });
  protected readonly notFound = computed(() => this.id() !== undefined && this.selected() === null);

  protected readonly swatches = computed(() =>
    TAG_SWATCHES.map((s) => ({ id: s.id, hex: tagHexFor(this.theme.resolved(), s.id) ?? s.dark })),
  );

  protected readonly mergeOptions = computed<readonly MenuOption[]>(() => {
    const own = this.selected()?.id;
    const targets = this.tagsService.tags().filter((tag) => tag.id !== own);
    if (targets.length === 0) {
      return [{ key: '', label: this.t('tags.page.mergeNoTargets'), disabled: true }];
    }
    return targets.map((tag) => ({ key: tag.id, label: tag.label }));
  });

  private readonly rowContext = computed<TagRowContext>(() => {
    const zone = this.settings.timezone();
    const now = new Date();
    return {
      t: (key, params) => this.t(key, params),
      date: (value, mode) => shortDate(value, mode, now, zone),
      today: now.toLocaleDateString('sv', { timeZone: zone }),
    };
  });
  protected readonly groups = computed(() => {
    const tag = this.selected();
    return tag ? groupTagItems(this.taggedItems.forTag(tag.id), this.rowContext()) : [];
  });
  protected readonly summary = computed(() => summarizeGroups(this.groups(), this.rowContext()));

  constructor() {
    registerTagsTutorial();
    // why: recolor, rename, merge and delete need a tag to act on. Gated on the tag
    //      count, not on the filtered rows, so typing a filter that matches nothing
    //      doesn't take the flow away mid-session.
    const tutorials = inject(TutorialService);
    let disposeOrganize: (() => void) | null = null;
    effect(() => {
      if (this.total() === 0) {
        disposeOrganize?.();
        disposeOrganize = null;
      } else {
        disposeOrganize ??= registerTagsOrganizeTutorial(tutorials);
      }
    });
    effect(() => {
      this.selected();
      this.renaming.set(false);
    });
    inject(DestroyRef).onDestroy(() => disposeOrganize?.());
    void this.tagsService.refresh().catch((e: unknown) => this.errors.report(e));
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected onRecolor(change: { readonly id: string; readonly swatchId: string | null }): void {
    void this.run(() => this.tagsService.setSwatch(change.id, change.swatchId));
  }

  protected onToggleTask(change: { readonly id: string; readonly done: boolean }): void {
    void this.run(() => this.taggedItems.setTaskDone(change.id, change.done));
  }

  // why: Enter and Escape both remove the input, which fires blur; the flag makes
  //      sure only the first of them decides.
  protected commitRename(tag: Tag, label: string): void {
    if (!this.renaming()) return;
    this.renaming.set(false);
    const next = label.trim();
    if (next === '' || next === tag.label) return;
    void this.run(() => this.tagsService.rename(tag.id, next));
  }

  protected mergeInto(from: Tag, toId: string): void {
    const to = this.tagsService.byId(toId);
    if (!to) return;
    this.confirm.ask(
      {
        title: this.t('tags.page.confirm.merge.title'),
        message: this.t('tags.page.mergeConfirm', { from: from.label, to: to.label }),
        confirmLabel: this.t('tags.page.confirm.merge.confirm'),
        cancelLabel: this.t('tags.page.confirm.cancel'),
        tone: 'danger',
      },
      () =>
        this.run(async () => {
          await this.admin.merge(from.id, to.id);
          await this.router.navigate(['/tags', to.id]);
        }),
    );
  }

  protected deleteTag(tag: Tag): void {
    const count = this.allRows().find((r) => r.tag.id === tag.id)?.count ?? 0;
    this.confirm.ask(
      {
        title: this.t('tags.page.confirm.delete.title'),
        message:
          count > 0
            ? this.t('tags.page.deleteConfirmUsed', { label: tag.label, count })
            : this.t('tags.page.deleteConfirm', { label: tag.label }),
        confirmLabel: this.t('tags.page.confirm.delete.confirm'),
        cancelLabel: this.t('tags.page.confirm.cancel'),
        tone: 'danger',
      },
      () =>
        this.run(async () => {
          await this.admin.deleteCascade(tag.id);
          await this.router.navigate(['/tags']);
        }),
    );
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.busy.set(true);
    try {
      await action();
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.busy.set(false);
    }
  }
}
