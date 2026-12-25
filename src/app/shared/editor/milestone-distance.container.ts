import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { AutocommitService } from '@core/versioning/autocommit.service';
import { MilestoneService } from '@core/versioning/milestone.service';
import { VariantsService } from '@core/versioning/variants.service';

// why: ambient "n commits desde <milestone>" line. Refetched whenever the
//      active variant changes or a new commit lands
//      (`AutocommitService.lastCommitAt`), not per keystroke. Renders nothing
//      until the active variant has at least one milestone in its history.
@Component({
  selector: 'mc-milestone-distance',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (text(); as label) {
      <p data-testid="milestone-badge">{{ label }}</p>
    }
  `,
  styles: `
    p {
      font-size: var(--mc-font-size-xs);
      color: var(--mc-fg-muted);
    }
  `,
})
export class MilestoneDistanceContainer {
  private readonly variants = inject(VariantsService);
  private readonly milestones = inject(MilestoneService);
  private readonly autocommit = inject(AutocommitService);
  private readonly i18n = inject(I18nService);

  private readonly distance = signal<{ name: string; count: number } | null>(null);
  protected readonly text = computed<string | null>(() => {
    const d = this.distance();
    return d ? this.i18n.t('editor.milestoneDistance', { n: d.count, name: d.name }) : null;
  });

  constructor() {
    effect(() => {
      const active = this.variants.getActive();
      this.autocommit.lastCommitAt();
      if (!active) {
        this.distance.set(null);
        return;
      }
      void this.milestones
        .commitsSinceLastMilestone(active.refs.main)
        .then((d) => this.distance.set(d))
        .catch(() => this.distance.set(null));
    });
  }
}
