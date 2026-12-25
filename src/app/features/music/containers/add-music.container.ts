import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import { YoutubeCommandModalComponent } from '../components/youtube-command-modal.component';
import { MusicImportService } from '../services/music-import.service';

/** "Agregar música": MP3 files and YouTube links behind one button. */
@Component({
  selector: 'mc-add-music',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, TextFieldComponent, YoutubeCommandModalComponent],
  templateUrl: './add-music.container.html',
  styleUrl: './add-music.container.css',
  host: {
    '(document:pointerdown)': 'onOutside($event)',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class AddMusicContainer {
  protected readonly imports = inject(MusicImportService);
  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly open = signal(false);
  protected readonly url = signal('');
  protected readonly commandOpen = signal(false);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected async onFiles(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (await this.imports.addFiles(files)) this.close();
  }

  // why: browsers can't download from YouTube; there the button builds a script to run
  //      instead, and only the desktop and mobile apps download directly.
  protected async submitUrl(): Promise<void> {
    if (this.url().trim() === '') return;
    if (!this.imports.youtubeAvailable) {
      this.open.set(false);
      this.commandOpen.set(true);
      return;
    }
    if (await this.imports.addFromYoutube(this.url())) {
      this.url.set('');
      this.close();
    }
  }

  protected closeCommand(): void {
    this.commandOpen.set(false);
    this.trigger().nativeElement.focus();
  }

  // why: the tutorial card sits outside; its buttons must not close the panel whose
  //      fields the next step points at.
  protected onOutside(event: Event): void {
    const target = event.target as HTMLElement;
    if (this.host.contains(target) || target.closest?.('mc-tutorial-overlay')) return;
    this.open.set(false);
  }

  protected onEscape(event: Event): void {
    if (!this.open()) return;
    event.preventDefault();
    this.close();
  }

  private close(): void {
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }
}
