import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { MC_INTERNAL_DND_TYPE, hasInternalDnd } from '@shared/utils/dnd';

import type { FileItem } from '../models/file-collection.types';
import { FileArtifactComponent, type FilePreview, hash } from './file-artifact.component';

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

const FREE_COLUMNS = 4;

interface FreeDragState {
  readonly id: string;
  readonly ox: number;
  readonly oy: number;
  readonly sx: number;
  readonly sy: number;
  readonly w: number;
  readonly h: number;
  moved: boolean;
}

// The cork board view of a collection: every file pinned as the object it is.
@Component({
  selector: 'mc-file-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FileArtifactComponent],
  templateUrl: './file-grid.component.html',
  styleUrl: './file-grid.component.css',
})
export class FileGridComponent {
  readonly items = input.required<readonly FileItem[]>();
  readonly freeLayout = input<boolean>(false);
  readonly previews = input<Record<string, string>>({});
  readonly editable = input<boolean>(true);
  readonly download = output<string>();
  readonly remove = output<string>();
  readonly moveUp = output<string>();
  readonly moveDown = output<string>();
  readonly reorder = output<{ from: string; to: string }>();
  readonly rename = output<{ id: string; name: string }>();
  readonly itemMove = output<{ id: string; x: number; y: number }>();

  // why: with very few items the cork board looks empty; tilt only when there
  //      are enough items to read as a real collage.
  protected readonly applyJitter = computed(() => this.items().length >= 3);

  protected previewFor(item: FileItem): FilePreview | null {
    const url = this.previews()[item.id];
    if (!url) return null;
    if (item.mime.startsWith('image/')) return { kind: 'image', url };
    if (item.mime === 'application/pdf') return { kind: 'pdf', url };
    return null;
  }

  protected readonly draggingId = signal<string | null>(null);
  protected readonly dropTargetId = signal<string | null>(null);

  protected onItemDragStart(event: DragEvent, id: string): void {
    if (!this.editable() || !event.dataTransfer) return;
    event.dataTransfer.setData(MC_INTERNAL_DND_TYPE, id);
    event.dataTransfer.effectAllowed = 'move';
    this.draggingId.set(id);
  }
  protected onItemDragOver(event: DragEvent, id: string): void {
    if (!this.editable() || !event.dataTransfer) return;
    if (!hasInternalDnd(event)) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'move';
    if (this.dropTargetId() !== id) this.dropTargetId.set(id);
  }
  protected onItemDragLeave(id: string): void {
    if (this.dropTargetId() === id) this.dropTargetId.set(null);
  }
  protected onItemDrop(event: DragEvent, to: string): void {
    if (!this.editable() || !event.dataTransfer) return;
    const from = event.dataTransfer.getData(MC_INTERNAL_DND_TYPE);
    if (!from) return;
    event.preventDefault();
    event.stopPropagation();
    this.dropTargetId.set(null);
    this.draggingId.set(null);
    if (from !== to) this.reorder.emit({ from, to });
  }
  protected onItemDragEnd(): void {
    this.draggingId.set(null);
    this.dropTargetId.set(null);
  }

  protected readonly freeBoardRef = viewChild<ElementRef<HTMLElement>>('freeBoardEl');
  protected readonly dragPos = signal<{ id: string; x: number; y: number } | null>(null);
  private dragState: FreeDragState | null = null;

  protected readonly rows = computed(() => Math.ceil(this.items().length / FREE_COLUMNS));

  // why: files nobody has moved yet start on a loose grid, so they are all visible
  //      and none covers another.
  protected positionFor(item: FileItem, index: number): { x: number; y: number } {
    const dragged = this.dragPos();
    if (dragged && dragged.id === item.id) return dragged;
    if (item.x !== undefined && item.y !== undefined) return { x: item.x, y: item.y };
    const h = hash(item.id);
    const col = index % FREE_COLUMNS;
    const row = Math.floor(index / FREE_COLUMNS);
    const x = ((col + 0.45 + ((h & 0xff) / 255) * 0.1) / FREE_COLUMNS) * 100;
    const y = ((row + 0.45 + (((h >> 8) & 0xff) / 255) * 0.1) / this.rows()) * 100;
    return { x, y };
  }

  protected onItemPointerDown(event: PointerEvent, item: FileItem, index: number): void {
    if (!this.editable()) return;
    const board = this.freeBoardRef()?.nativeElement;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    const pos = this.positionFor(item, index);
    this.dragState = {
      id: item.id,
      ox: pos.x,
      oy: pos.y,
      sx: event.clientX,
      sy: event.clientY,
      w: rect.width,
      h: rect.height,
      moved: false,
    };
  }

  protected onItemPointerMove(event: PointerEvent): void {
    const d = this.dragState;
    if (!d) return;
    const dx = event.clientX - d.sx;
    const dy = event.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    // why: the slot, not the file's button, takes the pointer once it moves, so letting
    //      go of a dragged file doesn't count as a click that downloads it.
    if (!d.moved) (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    d.moved = true;
    const x = clamp(d.ox + (dx / d.w) * 100, 3, 97);
    const y = clamp(d.oy + (dy / d.h) * 100, 3, 97);
    this.dragPos.set({ id: d.id, x, y });
  }

  protected onItemPointerUp(): void {
    const d = this.dragState;
    this.dragState = null;
    if (!d) return;
    const pos = this.dragPos();
    this.dragPos.set(null);
    if (d.moved && pos) this.itemMove.emit({ id: d.id, x: pos.x, y: pos.y });
  }
}
