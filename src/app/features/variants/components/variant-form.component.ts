import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PRINCIPAL_VARIANT_ID, variantSlug, type Variant } from '@core/versioning/variants.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';

export interface CreateVariantRequest {
  readonly name: string;
  readonly color: string;
  readonly fromVariantId: string;
}

// why: these are values saved with the variant (the person can pick any other),
//      not interface colours, so they do not come from the theme variables.
const PALETTE: readonly { readonly value: string; readonly label: TranslationKey }[] = [
  { value: '#a9c8ff', label: 'backup.color.blue' },
  { value: '#f5b400', label: 'backup.color.yellow' },
  { value: '#3fb950', label: 'backup.color.green' },
  { value: '#26c6da', label: 'backup.color.cyan' },
  { value: '#a370f7', label: 'backup.color.violet' },
  { value: '#f06292', label: 'backup.color.pink' },
  { value: '#ff7a45', label: 'backup.color.orange' },
  { value: '#9aa4af', label: 'backup.color.gray' },
];

/** Mounted only while open; the parent removes it on `closed`. */
@Component({
  selector: 'mc-variant-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective],
  templateUrl: './variant-form.component.html',
  styleUrl: './variant-form.component.css',
})
export class VariantFormComponent {
  protected readonly i18n = inject(I18nService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  readonly parents = input.required<readonly Variant[]>();
  readonly initialFromId = input<string>(PRINCIPAL_VARIANT_ID);
  readonly busy = input(false);
  readonly submitted = output<CreateVariantRequest>();
  readonly closed = output<void>();

  protected readonly palette = PALETTE;
  protected readonly name = signal('');
  protected readonly color = signal(PALETTE[0]!.value);
  protected readonly fromId = linkedSignal(() => this.initialFromId());
  protected readonly customColor = computed(() => !PALETTE.some((c) => c.value === this.color()));

  protected readonly error = computed<TranslationKey | null>(() => {
    const name = this.name().trim();
    if (!name) return null;
    const slug = variantSlug(name);
    if (!slug || slug === PRINCIPAL_VARIANT_ID) return 'backup.variants.error.invalid';
    if (this.parents().some((p) => p.id === slug)) return 'backup.variants.error.duplicate';
    return null;
  });

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  protected submit(): void {
    const name = this.name().trim();
    if (!name || this.error() || this.busy()) return;
    this.submitted.emit({ name, color: this.color(), fromVariantId: this.fromId() });
  }

  protected onBackdrop(event: Event): void {
    if (event.target === this.dialog().nativeElement) this.closed.emit();
  }
}
