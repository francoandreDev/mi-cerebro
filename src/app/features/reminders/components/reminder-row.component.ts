import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { SnoozePreset } from '@core/reminders/reminder-actions.service';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import type { ReminderRow } from '../utils/reminder-rows';
import { PalomaBirdComponent } from './paloma-bird.component';
import { PalomaNotePreviewComponent } from './paloma-note-preview/paloma-note-preview.component';

// why: a dwell delay, so the mouse passing over the bird does not pop its note.
const HOVER_DWELL_MS = 650;

@Component({
  selector: 'mc-reminder-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuButtonComponent, PalomaBirdComponent, PalomaNotePreviewComponent],
  host: {
    class: 'mc-panel',
    '[class.waiting]': 'row().waiting',
    '[class.focused]': 'focused()',
    '[class.selected]': 'selected()',
    '[class.snoozing]': 'snoozing()',
  },
  templateUrl: './reminder-row.component.html',
  styleUrl: './reminder-row.component.css',
})
export class ReminderRowComponent {
  readonly row = input.required<ReminderRow>();
  readonly focused = input(false);
  readonly selected = input(false);
  readonly snoozing = input(false);
  readonly open = output<void>();
  readonly snooze = output<SnoozePreset>();
  readonly complete = output<void>();
  readonly reopen = output<void>();

  protected readonly i18n = inject(I18nService);
  protected readonly note = signal<{ readonly top: number; readonly left: number } | null>(null);
  private dwell: ReturnType<typeof setTimeout> | undefined;

  protected readonly snoozeOptions = computed<readonly MenuOption[]>(() => {
    if (this.row().sourced) {
      return [{ key: 'skip', label: this.i18n.t('today.reminders.snooze.skip') }];
    }
    return (['hour', 'day', 'monday', 'weekend'] as const).map((key) => ({
      key,
      label: this.i18n.t(`today.reminders.snooze.${key}`),
    }));
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.dwell));
  }

  protected onSnooze(key: string): void {
    this.snooze.emit(key as SnoozePreset);
  }

  protected showNote(event: MouseEvent): void {
    if (!this.row().summary.note) return;
    const target = event.currentTarget as HTMLElement;
    clearTimeout(this.dwell);
    this.dwell = setTimeout(() => {
      const rect = target.getBoundingClientRect();
      this.note.set({ top: rect.top, left: rect.left + rect.width / 2 });
    }, HOVER_DWELL_MS);
  }

  protected hideNote(): void {
    clearTimeout(this.dwell);
    this.note.set(null);
  }
}
