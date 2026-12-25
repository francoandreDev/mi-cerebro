import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { FocusModeService } from '@core/focus-mode/focus-mode.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

import type { EditorFormatState, EditorHandle } from './editor-handle.types';
import { MenuItemComponent } from './menu-item.component';

interface FormatButton {
  readonly icon: IconName;
  readonly labelKey: TranslationKey;
  readonly active: (s: EditorFormatState) => boolean;
  readonly run: (e: EditorHandle) => void;
}

const FORMAT: readonly FormatButton[] = [
  {
    icon: 'text-b',
    labelKey: 'editor.mark.bold',
    active: (s) => s.bold,
    run: (e) => e.toggleBold(),
  },
  {
    icon: 'text-italic',
    labelKey: 'editor.mark.italic',
    active: (s) => s.italic,
    run: (e) => e.toggleItalic(),
  },
  {
    icon: 'text-h-two',
    labelKey: 'editor.selection.heading',
    active: (s) => s.heading === 2,
    run: (e) => e.setHeadingLevel(2),
  },
  {
    icon: 'text-h-three',
    labelKey: 'editor.selection.subheading',
    active: (s) => s.heading === 3,
    run: (e) => e.setHeadingLevel(3),
  },
  {
    icon: 'text-h-four',
    labelKey: 'editor.selection.minorHeading',
    active: (s) => s.heading === 4,
    run: (e) => e.setHeadingLevel(4),
  },
  {
    icon: 'quotes',
    labelKey: 'editor.citation',
    active: (s) => s.citation,
    run: (e) => e.toggleCitation(),
  },
  {
    icon: 'list-bullets',
    labelKey: 'editor.list.bullet',
    active: (s) => s.bulletList,
    run: (e) => e.toggleBulletList(),
  },
  {
    icon: 'list-numbers',
    labelKey: 'editor.list.ordered',
    active: (s) => s.orderedList,
    run: (e) => e.toggleOrderedList(),
  },
];

// Everything the editor can do that is not about a text selection. Meant to be
// projected inside a mc-more-menu, next to the entity's own items.
@Component({
  selector: 'mc-editor-tools',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, MenuItemComponent],
  templateUrl: './editor-tools.component.html',
  styleUrl: './editor-tools.component.scss',
})
export class EditorToolsComponent {
  readonly editor = input.required<EditorHandle>();

  protected readonly format = FORMAT;
  protected readonly focusMode = inject(FocusModeService);
  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
