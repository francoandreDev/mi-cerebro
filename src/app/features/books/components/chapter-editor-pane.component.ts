import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  type ElementRef,
} from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { TtsSegment } from '@core/tts/tts.types';
import { ChalkSurfaceComponent } from '@shared/chalk/chalk-surface.component';
import type { ChalkExportFormat } from '@shared/chalk/chalk-toolbar.component';
import type { ChalkLayer } from '@shared/chalk/chalk.types';
import { EditorComponent } from '@shared/editor/editor.component';
import { WriteHereDirective } from '@shared/editor/write-here.directive';
import { TypewriterModeService } from '@shared/editor/typewriter-mode.service';
import { toRoman } from '@shared/utils/roman';

import { BOOK_KIND, type Chapter } from '../models/book.types';
import { PageDrawing, type PageSlot } from './page-drawing';
import { playPageFlip, type TurnDirection } from './page-flip';

/** Where a chapter opens: its first page, its last one, or the page of a block. */
export type Landing = 'start' | 'end' | { readonly blockId: string };

// why: the count settles over a few frames while fonts and photos load; only the
//      number that lasts is worth writing.
const PAGE_COUNT_SETTLE_MS = 600;

@Component({
  selector: 'mc-chapter-editor-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChalkSurfaceComponent, EditorComponent, WriteHereDirective],
  templateUrl: './chapter-editor-pane.component.html',
  styleUrl: './chapter-editor-pane.component.css',
  host: {
    '[style.--mc-pages-x]': '(-currentSpread() * bandWidth()) + "px"',
    '[class.typewriter-mode]': 'typewriterMode.active()',
    '[class.drop-cap]': 'dropCap()',
  },
})
export class ChapterEditorPaneComponent {
  protected readonly entityKind = BOOK_KIND;
  readonly chapter = input.required<Chapter>();
  readonly editable = input<boolean>(true);
  readonly chapterIndex = input<number>(-1);
  readonly bookmarkBlockId = input<string | null>(null);
  readonly landing = input<Landing>('start');
  readonly dropCap = input<boolean>(true);
  /** Off while the layout is temporary (focus mode): its pages are not the book's. */
  readonly measuring = input<boolean>(true);

  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly toggleBookmark = output<string>();
  readonly pageCountChange = output<number>();
  readonly pageDrawingsChange = output<Readonly<Record<string, readonly ChalkLayer[]>>>();

  private readonly pagesRef = viewChild.required<ElementRef<HTMLElement>>('pagesEl');
  private readonly spreadRef = viewChild.required<ElementRef<HTMLElement>>('spreadEl');
  private readonly leftSurface = viewChild<ChalkSurfaceComponent>('leftSurface');
  private readonly rightSurface = viewChild<ChalkSurfaceComponent>('rightSurface');
  readonly editor = viewChild(EditorComponent);
  protected readonly typewriterMode = inject(TypewriterModeService);
  private readonly i18n = inject(I18nService);
  protected readonly spokenBlockId = signal<string | null>(null);

  // ---- Pagination ----------------------------------------------------------
  private readonly spreadIndex = signal(0);
  readonly currentSpread = this.spreadIndex.asReadonly();
  /** 2 facing pages, or 1 when the paper is too narrow for both. */
  readonly perSpread = signal(2);
  // why: the real distance between two spreads is 2 columns + 2 gaps, not the width
  //      of the paper; translating by clientWidth would drift on every turn.
  protected readonly bandWidth = signal(0);
  private readonly pageWidth = signal(0);
  private readonly contentWidth = signal(0);
  private readonly extraOffset = signal(0);
  protected readonly turning = signal<TurnDirection | null>(null);

  readonly totalSpreads = computed(() => {
    const band = this.bandWidth();
    if (band <= 0) return 1;
    // why: scrollWidth is a rounded number; a pixel of excess is not another page.
    return Math.max(1, Math.ceil((this.contentWidth() - this.extraOffset() - 2) / band));
  });
  readonly pageCount = computed(() => this.totalSpreads() * this.perSpread());
  readonly atFirst = computed(() => this.currentSpread() === 0);
  readonly atLast = computed(() => this.currentSpread() >= this.totalSpreads() - 1);

  // ---- Drawing -------------------------------------------------------------
  // why: strokes belong to a physical page (0-based, see Chapter.pageDrawings),
  //      not to the text that reflows under them.
  protected readonly leftPage = computed(() => this.currentSpread() * this.perSpread());
  protected readonly rightPage = computed(() => this.leftPage() + 1);
  protected readonly leftLayers = computed(() => this.layersOf(this.leftPage()));
  protected readonly rightLayers = computed(() => this.layersOf(this.rightPage()));
  readonly drawing = new PageDrawing(
    { left: this.leftSurface, right: this.rightSurface },
    this.editable,
  );

  protected readonly roman = computed(() => {
    const i = this.chapterIndex();
    return i >= 0 ? toRoman(i + 1) : '';
  });
  // why: the parent replaces the chapter object on every keystroke; the effects
  //      below must only run when it is another chapter.
  private readonly chapterId = computed(() => this.chapter().id);

  constructor() {
    effect(() => {
      this.chapterId();
      const landing = untracked(this.landing);
      this.spreadIndex.set(0);
      // why: the editor swaps its document in its own effect; two frames later the
      //      new columns are laid out and the landing page exists.
      requestAnimationFrame(() => requestAnimationFrame(() => this.land(landing)));
    });
    effect(() => {
      const max = this.totalSpreads() - 1;
      if (untracked(this.spreadIndex) > max) this.spreadIndex.set(max);
    });
    effect((onCleanup) => {
      this.chapterId();
      const pages = this.pageCount();
      if (this.bandWidth() <= 0 || !this.measuring()) return;
      const timer = setTimeout(() => this.pageCountChange.emit(pages), PAGE_COUNT_SETTLE_MS);
      onCleanup(() => clearTimeout(timer));
    });
    effect((onCleanup) => {
      const observer = new ResizeObserver(() => this.updateMetrics());
      observer.observe(this.pagesRef().nativeElement);
      observer.observe(this.spreadRef().nativeElement);
      onCleanup(() => observer.disconnect());
    });
    const onSelection = (): void => this.followCursor();
    document.addEventListener('selectionchange', onSelection);
    inject(DestroyRef).onDestroy(() =>
      document.removeEventListener('selectionchange', onSelection),
    );
  }

  /** False when there is no page left on that side of the chapter. */
  turn(direction: TurnDirection): boolean {
    if (direction === 'forward' ? this.atLast() : this.atFirst()) return false;
    if (this.turning() !== null) return true;
    const from = this.currentSpread();
    const to = from + (direction === 'forward' ? 1 : -1);
    if (this.perSpread() === 1 || this.bandWidth() <= 0 || prefersStillness()) {
      this.spreadIndex.set(to);
      return true;
    }
    this.turning.set(direction);
    playPageFlip(
      {
        direction,
        from,
        to,
        pages: this.pagesRef().nativeElement,
        spread: this.spreadRef().nativeElement,
        bandWidth: this.bandWidth(),
        pageWidth: this.pageWidth(),
      },
      () => this.spreadIndex.set(to),
      () => this.turning.set(null),
    );
    return true;
  }

  // why: pages are CSS columns moved with a transform, there is nothing to scroll:
  //      going to a paragraph means opening the spread it falls in.
  scrollToBlock(blockId: string): void {
    const band = this.bandWidth();
    const el = this.pagesRef().nativeElement.querySelector<HTMLElement>(
      `[data-block-id="${CSS.escape(blockId)}"]`,
    );
    if (!el || band <= 0) return;
    this.spreadIndex.set(Math.max(0, Math.floor(el.offsetLeft / band)));
  }

  // why: reading aloud walks the rendered text (each block carries its id) so the
  //      order matches the page exactly, unsaved edits included.
  getReadableSegments(): readonly TtsSegment[] {
    const blocks = this.pagesRef().nativeElement.querySelectorAll<HTMLElement>('[data-block-id]');
    return Array.from(blocks)
      .map((el) => ({ id: el.dataset['blockId'] ?? '', text: (el.textContent ?? '').trim() }))
      .filter((seg) => seg.id.length > 0 && seg.text.length > 0);
  }
  highlightSegment(id: string | null): void {
    this.spokenBlockId.set(id);
    if (id) this.scrollToBlock(id);
  }

  exportDrawing(format: ChalkExportFormat): Promise<void> {
    const right = this.perSpread() === 2 && this.drawing.focusedSlot() === 'right';
    const page = right ? this.rightPage() : this.leftPage();
    return this.drawing.export(`${this.chapter().title}-p${page + 1}`, format);
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
  protected onTitleInput(event: Event): void {
    this.titleChange.emit((event.target as HTMLTextAreaElement).value.replace(/\n/g, ' '));
  }
  protected onTitleEnter(event: Event): void {
    event.preventDefault();
    this.editor()?.focusStart();
  }
  protected onBodyChange(body: JSONContent): void {
    this.bodyChange.emit(body);
    // why: only the content grew. Measuring the paper again on each key brings
    //      sub-pixel differences that make the page creep after the cursor.
    requestAnimationFrame(() => this.contentWidth.set(this.pagesRef().nativeElement.scrollWidth));
  }
  protected onLayersChange(slot: PageSlot, layers: readonly ChalkLayer[]): void {
    const page = slot === 'left' ? this.leftPage() : this.rightPage();
    this.pageDrawingsChange.emit({ ...this.chapter().pageDrawings, [String(page)]: layers });
  }

  private layersOf(page: number): readonly ChalkLayer[] {
    return this.chapter().pageDrawings?.[String(page)] ?? [];
  }

  private land(landing: Landing): void {
    this.updateMetrics();
    if (landing === 'end') this.spreadIndex.set(this.totalSpreads() - 1);
    else if (landing !== 'start') this.scrollToBlock(landing.blockId);
  }

  private updateMetrics(): void {
    const pages = this.pagesRef().nativeElement;
    const css = getComputedStyle(pages);
    const padLeft = parseFloat(css.paddingLeft) || 0;
    const padRight = parseFloat(css.paddingRight) || 0;
    const gap = parseFloat(css.columnGap) || 0;
    const columns = Math.max(1, Number.parseInt(css.columnCount, 10) || 2);
    const inner = Math.max(0, this.spreadRef().nativeElement.clientWidth - padLeft - padRight);
    if (inner === 0) return;
    this.perSpread.set(columns);
    this.bandWidth.set(inner + gap);
    this.pageWidth.set(padLeft + (inner - (columns - 1) * gap) / columns);
    this.contentWidth.set(pages.scrollWidth);
    this.extraOffset.set(padLeft + padRight - gap);
  }

  private followCursor(): void {
    if (this.turning() !== null) return;
    const spread = this.spreadRef().nativeElement;
    const cursor = cursorRect(spread);
    if (!cursor) return;
    const paper = spread.getBoundingClientRect();
    if (cursor.left > paper.right) this.turn('forward');
    else if (cursor.right < paper.left) this.turn('backward');
  }
}

const prefersStillness = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const cursorRect = (spread: HTMLElement): DOMRect | null => {
  const selection = document.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (!spread.contains(range.startContainer)) return null;
  const rect = range.getBoundingClientRect();
  return rect.width === 0 && rect.height === 0 ? null : rect;
};
