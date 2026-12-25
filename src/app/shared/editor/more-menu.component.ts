import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

const ITEMS = '[role^="menuitem"]:not(:disabled)';

// Button plus dropdown whose items are projected (mc-menu-item, mc-editor-tools).
// why: mc-menu-button takes a flat list of options and closes on every pick;
//      here two owners (the editor and the entity) fill the same menu, and its
//      on/off items have to stay open.
@Component({
  selector: 'mc-more-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      #trigger
      type="button"
      [class]="quiet() ? 'mc-btn mc-btn--quiet inline' : 'mc-btn'"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      (click)="toggle()"
    >
      {{ label() }}
    </button>
    @if (open()) {
      <div
        class="panel"
        role="menu"
        tabindex="-1"
        [attr.aria-label]="label()"
        (click)="onPanelClick($event)"
        (keydown)="onKey($event)"
      >
        <ng-content />
      </div>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: inline-block;
      flex: none;
    }
    .inline {
      min-height: 32px;
      font-size: var(--mc-font-size-sm);
      color: var(--mc-fg-muted);
    }
    .panel {
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      z-index: 60;
      width: min(300px, calc(100vw - 32px));
      max-height: calc(100dvh - 140px);
      overflow-y: auto;
      padding: 6px;
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-elevated);
      box-shadow: var(--mc-shadow-lg);
    }
    .panel:focus-visible {
      outline: none;
      box-shadow: var(--mc-shadow-lg);
    }
  `,
  host: {
    '(document:pointerdown)': 'onOutside($event)',
  },
})
export class MoreMenuComponent {
  readonly label = input.required<string>();
  readonly quiet = input<boolean>(false);

  protected readonly open = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected toggle(): void {
    if (this.open()) return this.open.set(false);
    this.open.set(true);
    afterNextRender(() => this.items()[0]?.focus(), { injector: this.injector });
  }

  // why: on/off items (menuitemcheckbox) keep the menu open so several can be
  //      flipped in a row; one-shot items close it.
  protected onPanelClick(event: Event): void {
    const item = (event.target as HTMLElement).closest(ITEMS);
    if (item?.getAttribute('role') === 'menuitem') this.open.set(false);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'Tab') return this.open.set(false);
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.open.set(false);
      this.trigger().nativeElement.focus();
      return;
    }
    const items = this.items();
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = nextIndex(event.key, at, items.length);
    if (next === null) return;
    event.preventDefault();
    items[next]?.focus();
  }

  // why: the tutorial card sits outside the menu; "Siguiente" must not close
  //      the very menu whose items the next step points at.
  protected onOutside(event: Event): void {
    if (!this.open()) return;
    const target = event.target as HTMLElement;
    if (this.host.contains(target) || target.closest?.('mc-tutorial-overlay')) return;
    this.open.set(false);
  }

  private items(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll<HTMLElement>(ITEMS));
  }
}

const nextIndex = (key: string, at: number, count: number): number | null => {
  if (count === 0) return null;
  switch (key) {
    case 'ArrowDown':
    case 'ArrowRight':
      return (at + 1) % count;
    case 'ArrowUp':
    case 'ArrowLeft':
      return (at - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
};
