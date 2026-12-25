import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'mc-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // why: a static attribute input also lands on the host element, where the browser
  //      would show it as a tooltip.
  host: { '[attr.title]': 'null' },
  template: `
    <h1 class="title">
      {{ title() }}
      @if (count() !== null) {
        <span class="count">{{ count() }}</span>
      }
    </h1>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      min-height: 44px;
    }
    .title {
      margin: 0 12px 0 0;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.45;
    }
    .count {
      color: var(--mc-fg-muted);
      font-weight: 400;
    }
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly count = input<number | string | null>(null);
}
