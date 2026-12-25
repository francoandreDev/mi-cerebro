import { computed, signal, type Signal } from '@angular/core';

import { registerChalkShortcuts } from '@shared/chalk/chalk-shortcuts';
import type { ChalkSurfaceComponent } from '@shared/chalk/chalk-surface.component';
import type { ChalkExportFormat } from '@shared/chalk/chalk-toolbar.component';
import type { ChalkColorId, ChalkSize, ChalkTool } from '@shared/chalk/chalk.types';
import { chalkExportFilename } from '@shared/chalk/chalk.utils';
import { triggerDownload } from '@shared/utils/trigger-download';
import { svgToPngBlob } from '@shared/utils/svg-to-png';

export type PageSlot = 'left' | 'right';

/**
 * One toolbar for the drawing surfaces of the visible pages: undo, layers, clear and
 * export act on the page touched last. Create it in an injection context.
 */
export class PageDrawing {
  readonly active = signal(false);
  readonly tool = signal<ChalkTool>('chalk');
  readonly color = signal<ChalkColorId>('white');
  readonly size = signal<ChalkSize>('m');
  readonly focusedSlot = signal<PageSlot>('left');

  private readonly surface = computed(
    // why: only the left surface exists while pages are shown one at a time.
    () => this.surfaces[this.focusedSlot()]() ?? this.surfaces.left(),
  );
  readonly layersOpen = computed(() => this.surface()?.layersOpen() ?? false);
  readonly layerCount = computed(() => this.surface()?.layers().length ?? 0);
  readonly canUndo = computed(() => this.surface()?.canUndo() ?? false);
  readonly canRedo = computed(() => this.surface()?.canRedo() ?? false);
  readonly canClear = computed(() => this.surface()?.canClear() ?? false);

  constructor(
    private readonly surfaces: Readonly<
      Record<PageSlot, Signal<ChalkSurfaceComponent | undefined>>
    >,
    private readonly editable: Signal<boolean>,
  ) {
    registerChalkShortcuts({
      toggleMode: () => this.toggle(),
      pickChalk: () => this.active() && this.tool.set('chalk'),
      pickEraser: () => this.active() && this.tool.set('eraser'),
      pickColor: (c) => this.active() && this.color.set(c),
      undo: () => this.active() && this.undo(),
      redo: () => this.active() && this.redo(),
    });
  }

  toggle(): void {
    if (this.active() && this.layersOpen()) this.toggleLayers();
    if (this.editable()) this.active.update((v) => !v);
  }
  undo(): void {
    this.surface()?.undo();
  }
  redo(): void {
    this.surface()?.redo();
  }
  clear(): void {
    this.surface()?.clearActive();
  }
  toggleLayers(): void {
    this.surface()?.toggleLayers();
  }

  async export(name: string, format: ChalkExportFormat): Promise<void> {
    const data = this.surface()?.exportData();
    if (!data) return;
    const filename = chalkExportFilename(name, format);
    const blob =
      format === 'svg'
        ? new Blob([data.svg], { type: 'image/svg+xml' })
        : await svgToPngBlob(data.svg, data.width, data.height);
    triggerDownload(blob, filename);
  }
}
