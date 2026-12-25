import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { VariantsService } from '@core/versioning/variants.service';
import { IconComponent } from '@shared/icon/icon.component';

export type BranchWriteMode = 'draft' | 'comment' | null;

// why: names the real git branch the editor is about to commit to — see
//      variants.types.ts (family of 3 branches). Alt+P/Alt+C don't just
//      toggle a view, they write real commits onto draft/comments, so the
//      point of writing says so out loud.
@Component({
  selector: 'mc-editor-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @if (badge(); as text) {
      <p class="line" data-testid="branch-badge" role="status">
        {{ text }}
        @if (mode() === 'draft') {
          <span class="hint">{{ t('editor.session.active') }}</span>
        }
      </p>
    }
    @if (savedCount() !== null) {
      <p class="line saved" role="status">
        <mc-icon name="check" /> {{ t('editor.session.saved') }} ({{ savedCount() }})
      </p>
    }
  `,
  styles: `
    /* why: floats instead of sitting above the text — in the paginated book an
       extra line reflows every page away from the words being commented. */
    :host {
      position: fixed;
      inset: auto 0 calc(var(--mc-bottom-nav-h, 0px) + 16px);
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: fit-content;
      max-width: min(440px, calc(100vw - 32px));
      height: auto;
      margin: 0 auto;
      padding: 0;
      border: 0;
      background: transparent;
      font-family: var(--mc-font-sans);
      pointer-events: none;
    }
    .line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      margin: 0;
      padding: 8px 14px;
      border: 1px solid var(--mc-border-default);
      border-left: 3px solid var(--mc-accent-primary);
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-elevated);
      box-shadow: var(--mc-shadow-md);
      font-size: var(--mc-font-size-sm);
      color: var(--mc-fg-primary);
    }
    .hint {
      color: var(--mc-fg-muted);
    }
    .saved {
      border-left-color: var(--mc-state-success);
    }
  `,
})
export class EditorStatusContainer {
  readonly mode = input<BranchWriteMode>(null);
  readonly savedCount = input<number | null>(null);

  private readonly variants = inject(VariantsService);
  private readonly i18n = inject(I18nService);

  protected readonly badge = computed<string | null>(() => {
    const mode = this.mode();
    if (!mode) return null;
    const file = this.variants.file();
    const name = file.variants.find((v) => v.id === file.activeId)?.name ?? '';
    return this.i18n.t(
      mode === 'draft' ? 'drafts.session.branchBadge' : 'comments.session.branchBadge',
      { name },
    );
  });

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
