import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

export interface VariantOption {
  readonly id: string;
  readonly name: string;
}

const MANAGE = 'manage';

@Component({
  selector: 'mc-variant-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuButtonComponent],
  template: `
    <mc-menu-button
      variant="quiet"
      icon="git-branch"
      [label]="activeName()"
      [title]="i18n.t('shell.variant.switch', { name: activeName() })"
      [disabled]="busy()"
      [options]="options()"
      (choose)="onChoose($event)"
    />
  `,
})
export class VariantSwitcherComponent {
  readonly variants = input.required<readonly VariantOption[]>();
  readonly activeId = input.required<string>();
  readonly busy = input(false);
  readonly switchTo = output<string>();
  readonly manage = output<void>();

  protected readonly i18n = inject(I18nService);

  protected readonly activeName = computed(
    () => this.variants().find((v) => v.id === this.activeId())?.name ?? '',
  );

  protected readonly options = computed<readonly MenuOption[]>(() => [
    ...this.variants().map((v) => ({
      key: v.id,
      label: v.name,
      checked: v.id === this.activeId(),
    })),
    { key: MANAGE, label: this.i18n.t('variants.action.manage'), separator: true },
  ]);

  protected onChoose(key: string): void {
    if (key === MANAGE) this.manage.emit();
    else if (key !== this.activeId()) this.switchTo.emit(key);
  }
}
