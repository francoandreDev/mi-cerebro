import { LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { AutofocusDirective } from '@shared/forms/autofocus.directive';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';
import { MC_INTERNAL_DND_TYPE, hasInternalDnd } from '@shared/utils/dnd';

import { displayLabel, formatBytes, type FileItem } from '../models/file-collection.types';
import { extLabelOf, variantOf, type FileArtifactVariant } from '../models/file-variant';

@Component({
  selector: 'mc-file-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AutofocusDirective, LowerCasePipe, McShortDatePipe, MenuButtonComponent],
  templateUrl: './file-list.component.html',
  styleUrl: './file-list.component.css',
})
export class FileListComponent {
  readonly items = input.required<readonly FileItem[]>();
  readonly previews = input<Readonly<Record<string, string>>>({});
  readonly editable = input(true);

  readonly download = output<string>();
  readonly remove = output<string>();
  readonly moveUp = output<string>();
  readonly moveDown = output<string>();
  readonly reorder = output<{ from: string; to: string }>();
  readonly rename = output<{ id: string; name: string }>();

  private readonly i18n = inject(I18nService);
  protected readonly editingId = signal<string | null>(null);
  protected readonly draggingId = signal<string | null>(null);
  protected readonly targetId = signal<string | null>(null);

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected label(item: FileItem): string {
    return displayLabel(item);
  }
  protected size(item: FileItem): string {
    return formatBytes(item.bytes);
  }
  protected ext(item: FileItem): string {
    return extLabelOf(item).slice(0, 4);
  }
  protected variant(item: FileItem): FileArtifactVariant {
    return variantOf(item);
  }
  protected thumb(item: FileItem): string | null {
    return variantOf(item) === 'polaroid' ? (this.previews()[item.id] ?? null) : null;
  }

  protected menuFor(first: boolean, last: boolean): readonly MenuOption[] {
    return [
      { key: 'rename', label: this.t('files.items.rename'), icon: 'pencil-simple' },
      { key: 'up', label: this.t('files.items.moveUp'), icon: 'arrow-up', disabled: first },
      { key: 'down', label: this.t('files.items.moveDown'), icon: 'arrow-down', disabled: last },
      {
        key: 'delete',
        label: this.t('files.items.delete'),
        icon: 'trash',
        danger: true,
        separator: true,
      },
    ];
  }

  protected onMenu(key: string, item: FileItem): void {
    if (key === 'rename') this.editingId.set(item.id);
    else if (key === 'up') this.moveUp.emit(item.id);
    else if (key === 'down') this.moveDown.emit(item.id);
    else this.remove.emit(item.id);
  }

  // why: Enter and Escape remove the field, which also fires blur; only the first of
  //      them may decide.
  protected commitRename(item: FileItem, value: string): void {
    if (this.editingId() !== item.id) return;
    this.editingId.set(null);
    const name = value.trim();
    if (name !== displayLabel(item)) this.rename.emit({ id: item.id, name });
  }

  protected onDragStart(event: DragEvent, id: string): void {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData(MC_INTERNAL_DND_TYPE, id);
    event.dataTransfer.effectAllowed = 'move';
    this.draggingId.set(id);
  }
  protected onDragOver(event: DragEvent, id: string): void {
    if (!hasInternalDnd(event)) return;
    event.preventDefault();
    this.targetId.set(this.draggingId() === id ? null : id);
  }
  protected onDrop(event: DragEvent, to: string): void {
    const from = event.dataTransfer?.getData(MC_INTERNAL_DND_TYPE);
    this.onDragEnd();
    if (!from) return;
    event.preventDefault();
    if (from !== to) this.reorder.emit({ from, to });
  }
  protected onDragEnd(): void {
    this.draggingId.set(null);
    this.targetId.set(null);
  }
}
