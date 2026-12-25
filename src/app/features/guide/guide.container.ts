import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import {
  HOME_GROUPS,
  HOME_WORKFLOWS_FUTURE,
  HOME_WORKFLOWS_TODAY,
} from '@core/home-content/home-content';
import type { HomeCard, HomeWorkflow } from '@core/home-content/home-content';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { TutorialService } from '@core/tutorials/tutorial.service';
import { IconComponent } from '@shared/icon/icon.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';

// why: the manual that used to be the whole start page; Hoy took its place and the
//      guide is now opened from the help menu.
@Component({
  selector: 'mc-guide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, PageHeaderComponent],
  templateUrl: './guide.container.html',
  styleUrl: './guide.container.css',
})
export class GuideContainer {
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly tutorials = inject(TutorialService);

  protected readonly groups = HOME_GROUPS;
  protected readonly workflowsToday = HOME_WORKFLOWS_TODAY;
  protected readonly workflowsFuture = HOME_WORKFLOWS_FUTURE;

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected open(card: HomeCard): void {
    void this.router.navigateByUrl(card.route);
  }

  // why: capture/writing already play out entirely inside one page, so
  //      "Recorrer" for those just starts that page's own tutorial instead
  //      of duplicating the same steps as a separate flow definition. That
  //      tutorial only registers itself while its page is mounted, so from
  //      home we have to navigate there first — otherwise start() finds no
  //      matching definition and silently no-ops (auditoría 2026-07-24).
  private static readonly WORKFLOW_TUTORIAL_ID: Readonly<Record<string, string>> = {
    capture: 'notes',
    writing: 'writings',
    project: 'flow-project',
    daily: 'flow-daily',
    tagview: 'flow-tagview',
    study: 'flow-study',
  };
  private static readonly WORKFLOW_ROUTE: Readonly<Record<string, string>> = {
    capture: '/notes',
    writing: '/writings',
  };

  protected async startWorkflow(workflow: HomeWorkflow): Promise<void> {
    const id = GuideContainer.WORKFLOW_TUTORIAL_ID[workflow.key];
    if (!id) return;
    const route = GuideContainer.WORKFLOW_ROUTE[workflow.key];
    if (route && !this.router.url.startsWith(route)) {
      await this.router.navigateByUrl(route);
    }
    this.tutorials.start(id);
  }
}
