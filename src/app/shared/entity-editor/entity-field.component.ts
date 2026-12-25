import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// One labelled block of the entity data column.
@Component({
  selector: 'mc-entity-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="label" aria-hidden="true">{{ label() }}</div>
    <div class="value"><ng-content /></div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
      color: var(--mc-fg-muted);
      line-height: 1.45;
    }
    .label {
      font-size: 13px;
    }
    .value {
      min-width: 0;
      font-size: 14px;
    }
  `,
  host: { role: 'group', '[attr.aria-label]': 'label()' },
})
export class EntityFieldComponent {
  readonly label = input.required<string>();
}
