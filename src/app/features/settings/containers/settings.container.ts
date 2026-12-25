import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import {
  SETTINGS_CATALOG,
  SETTINGS_GROUPS,
  matchSettings,
  type SettingsGroupId,
} from '../utils/settings-catalog';
import { AlertsSectionContainer } from './alerts-section.container';
import { AppearanceSectionContainer } from './appearance-section.container';
import { BackupSectionContainer } from './backup-section.container';
import { registerSettingsTutorials } from './settings.tutorial';
import { WorkspaceSectionContainer } from './workspace-section.container';

/** Distance from the top of the viewport at which a section counts as the current one. */
const CURRENT_AT = 160;

@Component({
  selector: 'mc-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AlertsSectionContainer,
    AppearanceSectionContainer,
    BackupSectionContainer,
    EmptyStateComponent,
    PageHeaderComponent,
    TextFieldComponent,
    WorkspaceSectionContainer,
  ],
  templateUrl: './settings.container.html',
  styleUrl: './settings.container.css',
})
export class SettingsContainer {
  protected readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly query = signal('');
  protected readonly visible = computed(() =>
    matchSettings(this.query(), (key) => this.i18n.t(key)),
  );
  protected readonly groups = computed(() => {
    const visible = this.visible();
    const shown = new Set(SETTINGS_CATALOG.filter((s) => visible.has(s.id)).map((s) => s.group));
    return SETTINGS_GROUPS.filter((g) => shown.has(g.id));
  });

  private readonly scrolledTo = signal<SettingsGroupId>('appearance');
  protected readonly current = computed<SettingsGroupId | null>(() => {
    const groups = this.groups();
    const at = this.scrolledTo();
    return groups.some((g) => g.id === at) ? at : (groups[0]?.id ?? null);
  });
  private ignoreScrollUntil = 0;

  constructor() {
    registerSettingsTutorials();
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const scroller = this.host.nativeElement.closest('.content');
      if (!scroller) return;
      const onScroll = (): void => this.followScroll(scroller);
      scroller.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => scroller.removeEventListener('scroll', onScroll));
    });
  }

  protected goTo(id: SettingsGroupId): void {
    // why: the last groups can't reach the top of the page, so the click decides
    //      which one is current instead of the scroll it causes.
    this.ignoreScrollUntil = performance.now() + 200;
    this.scrolledTo.set(id);
    this.section(id)?.scrollIntoView({ block: 'start' });
  }

  private followScroll(scroller: Element): void {
    if (performance.now() < this.ignoreScrollUntil) return;
    const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    const groups = this.groups();
    const passed = groups.filter(
      (g) => (this.section(g.id)?.getBoundingClientRect().top ?? Infinity) <= CURRENT_AT,
    );
    const now = atEnd && scroller.scrollTop > 0 ? groups.at(-1) : passed.at(-1);
    if (now) this.scrolledTo.set(now.id);
  }

  private section(id: SettingsGroupId): HTMLElement | null {
    return this.host.nativeElement.querySelector(`#settings-${id}`);
  }
}
