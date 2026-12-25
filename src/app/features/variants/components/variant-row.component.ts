import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Variant } from '@core/versioning/variants.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

@Component({
  selector: 'mc-variant-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective, MenuButtonComponent],
  templateUrl: './variant-row.component.html',
  styleUrl: './variant-row.component.css',
})
export class VariantRowComponent {
  protected readonly i18n = inject(I18nService);
  private readonly colorInput = viewChild<ElementRef<HTMLInputElement>>('colorInput');

  readonly variant = input.required<Variant>();
  readonly summary = input.required<string>();
  readonly active = input(false);
  readonly busy = input(false);

  readonly compare = output<void>();
  readonly switchTo = output<void>();
  readonly rename = output<string>();
  readonly recolor = output<string>();
  readonly history = output<void>();
  readonly remove = output<void>();

  private readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
  protected readonly renaming = signal(false);
  protected readonly options = computed<readonly MenuOption[]>(() => {
    const t = this.i18n.t.bind(this.i18n);
    const active = this.active();
    return [
      { key: 'rename', label: t('backup.variants.rename'), icon: 'pencil-simple' },
      { key: 'color', label: t('backup.variants.color'), icon: 'palette' },
      ...(active
        ? [
            {
              key: 'history',
              label: t('backup.variants.history'),
              icon: 'clock-counter-clockwise' as const,
            },
          ]
        : []),
      {
        key: 'remove',
        label: t(active ? 'backup.variants.deleteActive' : 'backup.variants.delete'),
        icon: 'trash',
        danger: true,
        separator: true,
        disabled: active,
      },
    ];
  });

  constructor() {
    effect(() => this.nameInput()?.nativeElement.select());
  }

  protected choose(key: string): void {
    if (key === 'rename') this.renaming.set(true);
    else if (key === 'color') this.colorInput()?.nativeElement.click();
    else if (key === 'history') this.history.emit();
    else if (key === 'remove') this.remove.emit();
  }

  protected saveName(value: string): void {
    this.renaming.set(false);
    const next = value.trim();
    if (next && next !== this.variant().name) this.rename.emit(next);
  }
}
