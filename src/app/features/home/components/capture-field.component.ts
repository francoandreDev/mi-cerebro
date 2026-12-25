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

import {
  inferCapture,
  type CaptureDraft,
  type CaptureKind,
} from '@core/intents/dated-capture.service';
import { I18nService } from '@core/i18n/i18n.service';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

// why: Enter alone has to be enough, but what it will create must be in sight — the
//      choice shows up under the field while there is text, already set to the guess.
@Component({
  selector: 'mc-capture-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SegmentedComponent, TextFieldComponent],
  template: `
    <mc-text-field
      icon="plus"
      [clearable]="false"
      [placeholder]="i18n.t('today.capture.placeholder')"
      [disabled]="busy()"
      [(value)]="text"
      (submitted)="submit()"
    />
    @if (ready()) {
      <div class="choice">
        <mc-segmented
          [label]="i18n.t('today.capture.kind')"
          [options]="kinds"
          [value]="kind()"
          (valueChange)="setKind($event)"
        />
        <button type="button" class="mc-btn mc-btn--primary" [disabled]="busy()" (click)="submit()">
          {{ i18n.t('today.capture.save') }}
        </button>
      </div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
      --mc-field-height: 54px;
    }
    .choice {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
  `,
})
export class CaptureFieldComponent {
  readonly busy = input(false);
  readonly capture = output<CaptureDraft>();

  protected readonly i18n = inject(I18nService);
  private readonly field = viewChild.required(TextFieldComponent);

  protected readonly text = signal('');
  protected readonly ready = computed(() => this.text().trim() !== '');
  private readonly guess = computed(() => inferCapture(this.text()));
  // why: the choice made by hand survives until the guess itself changes.
  protected readonly kind = linkedSignal(() => this.guess().kind);

  protected readonly kinds = [
    { value: 'note', label: this.i18n.t('today.capture.note') },
    { value: 'task', label: this.i18n.t('today.capture.task') },
    { value: 'reminder', label: this.i18n.t('today.capture.reminder') },
  ];

  focus(): void {
    this.field().focus();
  }

  clear(): void {
    this.text.set('');
  }

  protected setKind(value: string): void {
    this.kind.set(value as CaptureKind);
  }

  protected submit(): void {
    if (!this.ready() || this.busy()) return;
    const guess = this.guess();
    // why: a note keeps every word; only tasks and reminders turn the date into data.
    const note = { kind: 'note', title: this.text().trim(), day: null, time: null } as const;
    this.capture.emit(this.kind() === 'note' ? note : { ...guess, kind: this.kind() });
  }
}
