import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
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
import { isValidProxyUrl, isValidRemoteUrl } from '@core/versioning/remote.config.io';
import type { RemoteConfig } from '@core/versioning/remote.types';
import { TextFieldComponent } from '@shared/ui/text-field.component';

type Step = 1 | 2 | 3;

interface StepText {
  readonly n: Step;
  readonly title: TranslationKey;
  readonly text: TranslationKey;
}

const STEPS: readonly StepText[] = [
  { n: 1, title: 'backup.github.step1.title', text: 'backup.github.step1.text' },
  { n: 2, title: 'backup.github.step2.title', text: 'backup.github.step2.text' },
  { n: 3, title: 'backup.github.step3.title', text: 'backup.github.step3.text' },
];

// why: nothing is stored and nothing touches the network until step 3 is
//      confirmed; until then the token only lives in this component's memory.
@Component({
  selector: 'mc-github-setup',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextFieldComponent],
  templateUrl: './github-setup.component.html',
  styleUrl: './github-setup.component.css',
})
export class GithubSetupComponent {
  protected readonly i18n = inject(I18nService);
  private readonly tokenInput = viewChild<ElementRef<HTMLInputElement>>('tokenInput');

  /** Address and proxy already in use, when the connection is being changed. */
  readonly currentUrl = input('');
  readonly currentProxy = input('');
  readonly variantNames = input.required<readonly string[]>();
  readonly busy = input(false);
  readonly canCancel = input(false);
  /** Save the connection and upload the first copy. */
  readonly upload = output<RemoteConfig>();
  /** Save the connection without uploading anything yet. */
  readonly saveOnly = output<RemoteConfig>();
  readonly cancelled = output<void>();

  protected readonly steps = STEPS;
  protected readonly step = signal<Step>(1);
  protected readonly url = linkedSignal(() => this.currentUrl());
  protected readonly proxy = linkedSignal(() => this.currentProxy());
  protected readonly error = signal<TranslationKey | null>(null);
  private token = '';

  protected readonly names = computed(() => this.variantNames().join(', '));

  protected goTo(step: Step): void {
    if (step >= this.step() || this.busy()) return;
    this.error.set(null);
    this.step.set(step);
  }

  protected acceptUrl(): void {
    if (!isValidRemoteUrl(this.url())) {
      this.error.set('backup.github.error.url');
      return;
    }
    this.error.set(null);
    this.step.set(2);
    setTimeout(() => this.tokenInput()?.nativeElement.focus());
  }

  protected acceptToken(token: string): void {
    const proxy = this.proxy().trim();
    if (!token.trim()) {
      this.error.set('backup.github.error.token');
      return;
    }
    if (proxy && !isValidProxyUrl(proxy)) {
      this.error.set('backup.github.error.proxy');
      return;
    }
    this.token = token.trim();
    this.error.set(null);
    this.step.set(3);
  }

  protected config(): RemoteConfig {
    const corsProxyUrl = this.proxy().trim();
    return {
      url: this.url().trim(),
      token: this.token,
      ...(corsProxyUrl ? { corsProxyUrl } : {}),
    };
  }
}
