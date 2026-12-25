import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Title and explanation on the left, the projected control on the right. */
@Component({
  selector: 'mc-setting-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', '[class.stacked]': 'stacked()' },
  template: `
    <div class="texts">
      <h3>{{ title() }}</h3>
      <p>{{ hint() }}</p>
    </div>
    <div class="control"><ng-content /></div>
    <ng-content select="[below]" />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 20px;
      padding: 16px 0;
      border-bottom: 1px solid var(--mc-border-default);
    }
    .texts {
      flex: 1 1 260px;
      min-width: 0;
    }
    h3 {
      font-size: 15px;
      font-weight: 600;
    }
    p {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    .control {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    :host(.stacked) .texts,
    :host(.stacked) .control {
      flex: 1 0 100%;
    }
  `,
})
export class SettingRowComponent {
  readonly title = input.required<string>();
  readonly hint = input.required<string>();
  /** Puts the control under the text, for wide ones. */
  readonly stacked = input(false);
}
