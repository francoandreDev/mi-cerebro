import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';

let nextId = 0;

// why: the app speaks in metaphors (floración, cordillera, central sin línea al espejo);
//      the hint keeps them and adds the literal meaning on hover, focus or tap, so a new
//      user never has to open a feature just to learn what its name refers to.
@Component({
  selector: 'mc-glossary-hint',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="hint"
      [attr.aria-label]="label()"
      [attr.aria-describedby]="open() ? tipId : null"
      [attr.aria-expanded]="open()"
      (click)="toggle($event)"
      (focus)="open.set(true)"
      (blur)="open.set(false)"
      (mouseenter)="open.set(true)"
      (mouseleave)="open.set(false)"
      (keydown.escape)="open.set(false)"
    >
      <mc-icon name="info" aria-hidden="true" />
    </button>
    @if (open()) {
      <span class="tip" role="tooltip" [id]="tipId">{{ text() }}</span>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: inline-flex;
      vertical-align: middle;
    }
    .hint {
      display: inline-grid;
      place-items: center;
      width: 20px;
      height: 20px;
      padding: 0;
      border: 0;
      border-radius: var(--mc-radius-pill);
      background: transparent;
      color: var(--mc-fg-muted);
      cursor: help;
    }
    .hint:hover,
    .hint:focus-visible {
      color: var(--mc-accent-primary);
    }
    .hint:focus-visible {
      outline: 2px solid var(--mc-focus-ring);
      outline-offset: 1px;
    }
    .tip {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 70;
      width: max-content;
      max-width: min(260px, 70vw);
      padding: var(--mc-space-2) var(--mc-space-3);
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-elevated);
      color: var(--mc-fg-primary);
      box-shadow: var(--mc-shadow-md);
      font-size: var(--mc-font-size-sm);
      font-weight: 400;
      line-height: var(--mc-line-base);
      text-transform: none;
      letter-spacing: normal;
      white-space: normal;
    }
  `,
})
export class GlossaryHintComponent {
  readonly text = input.required<string>();
  readonly label = input.required<string>();

  protected readonly open = signal<boolean>(false);
  protected readonly tipId = `mc-glossary-${nextId++}`;

  protected toggle(event: Event): void {
    event.stopPropagation();
    this.open.update((v) => !v);
  }
}
