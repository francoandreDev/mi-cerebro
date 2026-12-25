import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

@Component({
  selector: 'mc-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // why: a static attribute input also lands on the host element, where the browser
  //      would show it as a tooltip.
  host: { '[attr.title]': 'null' },
  imports: [IconComponent],
  template: `
    @if (icon(); as name) {
      <mc-icon [name]="name" />
    }
    <p class="title">{{ title() }}</p>
    @if (text()) {
      <p class="text">{{ text() }}</p>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 40px 20px;
      text-align: center;
    }
    mc-icon {
      margin-bottom: 4px;
      color: var(--mc-fg-muted);
      font-size: 28px;
    }
    .title {
      font-size: 16px;
      font-weight: 600;
    }
    .text {
      max-width: 44ch;
      margin-bottom: 8px;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly icon = input<IconName | null>(null);
}
