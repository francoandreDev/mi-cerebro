import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import type { EditorHandle } from './editor-handle.types';
import { EditorToolsComponent } from './editor-tools.component';
import { MoreMenuComponent } from './more-menu.component';

// Inline access to the editor tools for screens that are not laid out with
// mc-entity-editor (which already lists them under its own "Más" button).
@Component({
  selector: 'mc-editor-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorToolsComponent, MoreMenuComponent],
  template: `
    <mc-more-menu data-tutorial="editor-more" [label]="t('editor.tools.inline')" [quiet]="true">
      <mc-editor-tools [editor]="editor()" />
    </mc-more-menu>
  `,
  styles: `
    :host {
      display: flex;
      justify-content: flex-end;
    }
  `,
})
export class EditorToolbarComponent {
  readonly editor = input.required<EditorHandle>();
  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
