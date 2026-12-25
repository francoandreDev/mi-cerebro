import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

export interface MenuOption {
  readonly key: string;
  readonly label: string;
  readonly icon?: IconName;
  /** Present on toggles and single choices: shows a check and exposes aria-checked. */
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  /** Draws a divider above this option. */
  readonly separator?: boolean;
}

export type MenuButtonVariant = 'primary' | 'ghost' | 'secondary' | 'quiet';

const EDGE = 8;
const GAP = 4;

@Component({
  selector: 'mc-menu-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  templateUrl: './menu-button.component.html',
  styleUrl: './menu-button.component.css',
})
export class MenuButtonComponent {
  readonly label = input.required<string>();
  readonly options = input.required<readonly MenuOption[]>();
  readonly variant = input<MenuButtonVariant>('primary');
  readonly icon = input<IconName | null>(null);
  /** Hides the text and the caret; `label` stays as the accessible name. */
  readonly iconOnly = input(false);
  readonly disabled = input(false);
  readonly choose = output<string>();

  protected readonly open = signal(false);
  protected readonly triggerClass = computed(() => {
    if (this.variant() === 'ghost') return 'ghost';
    const kind = this.variant() === 'secondary' ? '' : ` mc-btn--${this.variant()}`;
    return `mc-btn${kind}${this.iconOnly() ? ' mc-btn--icon' : ''}`;
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild.required<ElementRef<HTMLUListElement>>('menu');

  protected toggle(event: Event): void {
    event.stopPropagation();
    if (this.open()) this.close();
    else this.show();
  }

  protected pick(option: MenuOption, event: Event): void {
    event.stopPropagation();
    this.close();
    this.trigger().nativeElement.focus();
    this.choose.emit(option.key);
  }

  protected onKey(event: KeyboardEvent): void {
    if (!this.open()) {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      this.show();
      return;
    }
    const items = this.items();
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const target: Record<string, number> = {
      ArrowDown: (at + 1) % items.length,
      ArrowUp: (at - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const next = target[event.key];
    if (next !== undefined) {
      event.preventDefault();
      event.stopPropagation();
      items[next]?.focus();
    } else if (event.key === 'Tab') {
      this.close();
    }
  }

  // why: the menu lives in the top layer so a scrolling or overflow-hidden parent
  //      can't clip it; that also means its position has to be measured here.
  private show(): void {
    const menu = this.menu().nativeElement;
    menu.showPopover?.();
    this.open.set(true);
    const box = this.trigger().nativeElement.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - GAP - EDGE;
    const above = box.top - GAP - EDGE;
    const up = menu.offsetHeight > below && above > below;
    const left = Math.min(box.left, window.innerWidth - menu.offsetWidth - EDGE);
    menu.style.maxHeight = `${Math.max(120, up ? above : below)}px`;
    menu.style.left = `${Math.max(EDGE, left)}px`;
    menu.style.top = `${up ? box.top - GAP - menu.offsetHeight : box.bottom + GAP}px`;
    this.items()[0]?.focus({ preventScroll: true });
  }

  private close(): void {
    if (!this.open()) return;
    this.menu().nativeElement.hidePopover?.();
    this.open.set(false);
  }

  private items(): HTMLButtonElement[] {
    return Array.from(this.menu().nativeElement.querySelectorAll('button:not(:disabled)'));
  }

  @HostListener('document:pointerdown', ['$event'])
  protected onDocClick(event: Event): void {
    const target = event.target as Node | null;
    if (target && this.host.nativeElement.contains(target)) return;
    this.close();
  }

  @HostListener('window:resize')
  protected onResize(): void {
    this.close();
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected onEsc(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    this.close();
    this.trigger().nativeElement.focus();
  }
}
