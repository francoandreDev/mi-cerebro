import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

import { I18nService } from '@core/i18n/i18n.service';
import { KeyboardHelpService } from '@core/shortcuts/keyboard-help.service';
import { routePageId } from '@core/shortcuts/route-page-id';
import { TutorialService } from '@core/tutorials/tutorial.service';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import { BackupStatusService } from '../containers/backup-status.service';

const FLOW_PREFIX = 'flow:';

// why: single entry point for "guía de la página" and "atajos", next to the brand
//      instead of floating over the page, where it covered content and bars.
@Component({
  selector: 'mc-page-help-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuButtonComponent],
  template: `
    <mc-menu-button
      variant="quiet"
      icon="question"
      [iconOnly]="true"
      [label]="i18n.t('shell.help.open')"
      [options]="options()"
      (choose)="onChoose($event)"
    />
  `,
})
export class PageHelpControlComponent {
  /** Something was picked, so a panel holding this control can close. */
  readonly picked = output<void>();

  protected readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly tutorials = inject(TutorialService);
  private readonly keyboardHelp = inject(KeyboardHelpService);
  private readonly backupStatus = inject(BackupStatusService);

  private readonly pageId = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => routePageId(e.urlAfterRedirects)),
      startWith(routePageId(this.router.url)),
    ),
    { initialValue: routePageId(this.router.url) },
  );

  protected readonly options = computed<readonly MenuOption[]>(() => {
    const flows = this.tutorials.tutorialsForPage(this.pageId() ?? '');
    const pageGuide = this.i18n.t('tutorial.control.open');
    return [
      ...flows.map((flow) => ({
        key: FLOW_PREFIX + flow.id,
        icon: 'sparkle' as const,
        label: flows.length > 1 && flow.labelKey ? this.i18n.t(flow.labelKey) : pageGuide,
      })),
      { key: 'guide', icon: 'books', label: this.i18n.t('shell.help.guide') },
      { key: 'shortcuts', icon: 'keyboard', label: this.i18n.t('tutorial.control.shortcuts') },
      {
        key: 'history',
        icon: 'clock-counter-clockwise',
        label: this.backupStatus.label(),
        separator: true,
      },
    ];
  });

  protected onChoose(key: string): void {
    this.picked.emit();
    if (key === 'guide' || key === 'history') void this.router.navigateByUrl(`/${key}`);
    else if (key === 'shortcuts') this.keyboardHelp.openDialog();
    else this.tutorials.start(key.slice(FLOW_PREFIX.length));
  }
}
