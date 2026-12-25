import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { FocusModeService } from '@core/focus-mode/focus-mode.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { ImageReaderService } from '@core/images/image-reader.service';
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
import { TtsService } from '@core/tts/tts.service';
import type { TtsAction, TtsPaneState } from '@core/tts/tts.types';
import { WritingStatsService } from '@core/writing-stats/writing-stats.service';
import { emptyWritingStats } from '@core/writing-stats/writing-stats.types';
import { ChalkToolbarComponent } from '@shared/chalk/chalk-toolbar.component';
import { EditorToolsComponent } from '@shared/editor/editor-tools.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { MoreMenuComponent } from '@shared/editor/more-menu.component';
import { IconComponent } from '@shared/icon/icon.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { TtsControlsComponent } from '@shared/tts-controls/tts-controls.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { ProgressBarComponent } from '@shared/ui/progress-bar.component';
import { mediaQuery } from '@shared/utils/media-query';
import { triggerDownload } from '@shared/utils/trigger-download';

import {
  ChapterEditorPaneComponent,
  type Landing,
} from '../components/chapter-editor-pane.component';
import { ReaderProgressComponent } from '../components/reader-progress.component';
import { ReaderTocComponent } from '../components/reader-toc.component';
import {
  buildImageResolver,
  chapterToMarkdown,
  markdownFilename,
} from '../services/book-export.util';
import { visibleBookPages } from '../services/book-pages';
import { registerReaderShortcuts } from './book-reader.shortcuts';
import { registerBooksCollabTutorial } from './books-collab.tutorial';
import { registerBooksEditorAdvancedTutorial } from './books-editor-advanced.tutorial';
import { registerBooksTtsTutorial } from './books-tts.tutorial';
import { loadDropCap, saveDropCap } from './reader-prefs';
import { ReaderStore } from './reader.store';

type Panel = 'listen' | 'progress';

@Component({
  selector: 'mc-book-reader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChalkToolbarComponent,
    ChapterEditorPaneComponent,
    EditorToolsComponent,
    EmptyStateComponent,
    IconComponent,
    LockBannerComponent,
    MenuItemComponent,
    MoreMenuComponent,
    ProgressBarComponent,
    ReaderProgressComponent,
    ReaderTocComponent,
    RouterLink,
    TtsControlsComponent,
  ],
  templateUrl: './book-reader.container.html',
  styleUrl: './book-reader.container.css',
  host: { class: 'mc-page', '(keydown.escape)': 'onEscape($event)' },
})
export class BookReaderContainer {
  readonly id = input<string | undefined>(undefined);
  readonly chapterId = input<string | undefined>(undefined);

  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly writingStats = inject(WritingStatsService);
  private readonly tts = inject(TtsService);
  private readonly imageReader = inject(ImageReaderService);
  protected readonly focusMode = inject(FocusModeService);
  private enteredFocus = false;

  protected readonly store = new ReaderStore();
  protected readonly lock = this.store.lock;
  protected readonly pane = viewChild(ChapterEditorPaneComponent);
  protected readonly drawing = computed(() => this.pane()?.drawing);

  /** Not enough room for every button in the bar: the rest moves into "Más". */
  protected readonly compact = mediaQuery('(max-width: 760px)', false);
  protected readonly tocOverlays = mediaQuery('(max-width: 900px)', false);
  protected readonly tocOpen = signal(!untracked(this.tocOverlays));
  protected readonly panel = signal<Panel | null>(null);
  protected readonly dropCap = signal(loadDropCap());
  private readonly sideOfArrival = signal<'start' | 'end' | null>(null);

  protected readonly landing = computed<Landing>(() => {
    const blockId = this.store.bookmarkBlockId();
    return this.sideOfArrival() ?? (blockId ? { blockId } : 'start');
  });
  protected readonly ttsState = computed<TtsPaneState>(() => ({
    supported: this.tts.supported,
    speaking: this.tts.speaking(),
    paused: this.tts.paused(),
    voices: this.tts.voices(),
    prefs: this.tts.prefs(),
  }));
  protected readonly stats = computed(() => ({
    chapter: this.store.chapter()?.stats ?? emptyWritingStats(),
    book: this.store.book()?.stats ?? emptyWritingStats(),
    global: this.writingStats.global(),
  }));

  protected readonly pages = computed(() => {
    const pane = this.pane();
    const chapter = this.store.chapter();
    if (!pane || !chapter) return null;
    return visibleBookPages(this.store.chapters(), chapter.id, {
      spread: pane.currentSpread(),
      perSpread: pane.perSpread(),
      livePages: pane.pageCount(),
    });
  });
  protected readonly pagesLabel = computed(() => {
    const p = this.pages();
    if (!p) return '';
    return p.first === p.last
      ? this.t('books.index.pageOf', { page: p.first, total: p.total })
      : this.t('books.reader.pagesOf', p);
  });
  protected readonly percent = computed(() => {
    const p = this.pages();
    return p ? (p.last / p.total) * 100 : 0;
  });
  protected readonly canGoBack = computed(() => !this.pane()?.atFirst() || !!this.store.prev());
  protected readonly canGoOn = computed(() => !this.pane()?.atLast() || !!this.store.next());
  protected readonly statusKey = computed(() =>
    this.lock.editable() ? this.store.status() : ('readonly' as const),
  );
  protected readonly bookLink = computed(() => {
    const book = this.store.book();
    return book ? ['/books', entitySlugSegment(book.title, book.id, 'libro')] : ['/books'];
  });

  constructor() {
    registerBooksEditorAdvancedTutorial();
    registerBooksCollabTutorial();
    registerBooksTtsTutorial();
    registerReaderShortcuts({
      prevChapter: () => this.goToChapter(this.store.prev()?.id, 'start'),
      nextChapter: () => this.goToChapter(this.store.next()?.id, 'start'),
      prevPage: () => this.turn('backward'),
      nextPage: () => this.turn('forward'),
      toggleFocus: () => this.toggleFocus(),
      toggleIndex: () => this.tocOpen.update((v) => !v),
      toggleTts: () => this.listen(),
    });
    effect(() => {
      const bookId = this.id();
      const chapterId = this.chapterId();
      if (!bookId || !chapterId) return;
      untracked(() => void this.store.load(extractEntityId(bookId), extractEntityId(chapterId)));
    });
    // why: reading aloud follows the blocks of the chapter on screen; on another
    //      chapter they no longer exist. Tied to the id: the chapter object changes
    //      on every key.
    const openChapterId = computed(() => this.store.chapter()?.id);
    effect(() => {
      openChapterId();
      untracked(() => this.tts.stop());
    });
    inject(DestroyRef).onDestroy(() => {
      this.tts.stop();
      if (this.enteredFocus) this.focusMode.disable();
    });
  }

  protected t(key: TranslationKey, params?: object): string {
    return this.i18n.t(key, params as Record<string, string | number>);
  }

  // ---- Moving around -------------------------------------------------------
  protected turn(direction: 'forward' | 'backward'): void {
    if (!this.pane() || this.pane()?.turn(direction)) return;
    if (direction === 'forward') this.goToChapter(this.store.next()?.id, 'start');
    else this.goToChapter(this.store.prev()?.id, 'end');
  }
  protected jumpTo(chapterId: string): void {
    if (this.tocOverlays()) this.tocOpen.set(false);
    this.goToChapter(chapterId, null);
  }
  private goToChapter(chapterId: string | undefined, side: 'start' | 'end' | null): void {
    if (!chapterId || chapterId === this.store.chapter()?.id) return;
    this.sideOfArrival.set(side);
    const title = this.store.chapters().find((c) => c.id === chapterId)?.title ?? '';
    void this.router.navigate([
      ...this.bookLink(),
      entitySlugSegment(title, chapterId, 'capitulo'),
    ]);
  }
  protected async onAddChapter(): Promise<void> {
    const chapter = await this.store.addChapter();
    if (chapter) this.jumpTo(chapter.id);
  }

  // ---- Bar -----------------------------------------------------------------
  protected toggleFocus(): void {
    this.enteredFocus = !this.focusMode.active();
    this.panel.set(null);
    this.focusMode.toggle();
  }
  protected togglePanel(panel: Panel): void {
    this.panel.update((v) => (v === panel ? null : panel));
  }
  protected onEscape(event: Event): void {
    if (this.panel() === null && !(this.tocOverlays() && this.tocOpen())) return;
    event.preventDefault();
    this.panel.set(null);
    if (this.tocOverlays()) this.tocOpen.set(false);
  }
  protected toggleDropCap(): void {
    this.dropCap.update((v) => !v);
    saveDropCap(this.dropCap());
  }

  // ---- Reading aloud -------------------------------------------------------
  protected onListenButton(): void {
    if (!this.tts.speaking() && this.panel() !== 'listen') this.listen();
    else this.togglePanel('listen');
  }
  protected listen(): void {
    if (!this.tts.supported) return;
    if (!this.focusMode.active()) this.panel.set('listen');
    this.onTtsAction({ kind: 'toggle' });
  }
  protected onTtsAction(action: TtsAction): void {
    if (action.kind === 'prefs') this.tts.setPrefs(action.prefs);
    else if (action.kind === 'stop') this.tts.stop();
    else if (this.tts.paused()) this.tts.resume();
    else if (this.tts.speaking()) this.tts.pause();
    else {
      const segments = this.pane()?.getReadableSegments() ?? [];
      this.tts.speakSegments(segments, (id) => this.pane()?.highlightSegment(id));
    }
  }

  protected async onExport(): Promise<void> {
    const chapter = this.store.chapter();
    if (!chapter) return;
    try {
      const resolveImage = await buildImageResolver(this.imageReader, [chapter.body]);
      const untitled = this.t('books.chapters.untitled');
      const md = chapterToMarkdown(chapter, untitled, resolveImage);
      const name = markdownFilename(chapter.title || untitled, 'capitulo');
      triggerDownload(new Blob([md], { type: 'text/markdown' }), name);
    } catch (e) {
      this.store.report(e);
    }
  }
}
