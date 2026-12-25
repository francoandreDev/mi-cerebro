import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import type { Editor, JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import { ImageReaderService } from '@core/images/image-reader.service';
import { RelationsService } from '@core/relations/relations.service';
import { routeFor } from '@core/search/kind-routes';
import { BOOKMARK_PIN_META_KEY } from '@core/tiptap/bookmark-pin/bookmark-pin.ext';
import { COMMENT_CLOUDS_META_KEY } from '@core/tiptap/comment-clouds/comment-clouds.ext';
import { COMMENT_RANGE_MAPPING_META_KEY } from '@core/tiptap/comment-range-mapping/comment-range-mapping.ext';
import { DRAFT_DECORATIONS_META_KEY } from '@core/tiptap/draft-decorations/draft-decorations.ext';
import { ENTITY_REF_NAME } from '@core/tiptap/entity-ref/entity-ref.node';
import { TTS_HIGHLIGHT_META_KEY } from '@core/tiptap/tts-highlight/tts-highlight.ext';
import { TYPEWRITER_FOCUS_META_KEY } from '@core/tiptap/typewriter-focus/typewriter-focus.ext';
import { CommentsService } from '@core/versioning/comments.service';
import { DraftsService } from '@core/versioning/drafts.service';
import type { DiffMark } from '@core/versioning/drafts.types';

import type { SelectionAction, SelectionMenuPreset } from './bubble-menu.actions';
import { BubbleMenuComponent } from './bubble-menu.component';
import { CommentPopoverComponent } from './comment-popover.component';
import { CommentsPanelContainer } from './comments-panel.container';
import { DraftSessionController } from './draft-session.controller';
import { DraftsPanelContainer } from './drafts-panel.container';
import { EditorCommentsCoordinator } from './editor-comments.coordinator';
import { EditorFormatApi } from './editor-format.api';
import { EDITOR_TOOLS_HOST, type EditorHandle } from './editor-handle.types';
import {
  blockIdAtSelection,
  blockSpanAtSelection,
  cloudAnchor,
  rangeWithinBlockAtSelection,
} from './editor-selection.utils';
import { EditorStatusContainer, type BranchWriteMode } from './editor-status.container';
import { EditorToolbarComponent } from './editor-toolbar.component';
import type { EntityLinkPicked } from './entity-link-picker-dialog.component';
import { EntityLinkPickerDialogComponent } from './entity-link-picker-dialog.component';
import { FloatingDirective, type FloatingAnchorFn } from './floating.directive';
import { ImagePickerDialogComponent } from './image-picker-dialog.component';
import { MilestoneDistanceContainer } from './milestone-distance.container';
import { SelectionMenuController } from './selection-menu.controller';
import { createEditorInstance, jsonEquals } from './setup-editor';
import { TopLayerDirective } from './top-layer.directive';
import { TypewriterModeService } from './typewriter-mode.service';

@Component({
  selector: 'mc-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BubbleMenuComponent,
    CommentPopoverComponent,
    CommentsPanelContainer,
    DraftsPanelContainer,
    EditorStatusContainer,
    EditorToolbarComponent,
    EntityLinkPickerDialogComponent,
    FloatingDirective,
    ImagePickerDialogComponent,
    MilestoneDistanceContainer,
    TopLayerDirective,
  ],
  host: {
    '[class.chalkboard-style]': 'chalkboardStyle()',
    '(document:keydown)': 'onShortcut($event)',
    '(document:keydown.escape)': 'onEscape($event)',
    '(document:mousedown)': 'onDocumentMouseDown($event)',
    '(document:mouseup)': 'selection.onMouseUp()',
    '(document:focusin)': 'selection.onFocusIn($event.target)',
  },
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css',
})
export class EditorComponent extends EditorFormatApi implements EditorHandle {
  readonly value = input.required<JSONContent>();
  readonly placeholder = input<string>('');
  readonly editable = input<boolean>(true);
  readonly entityId = input<string>('');
  readonly entityTitle = input<string>('');
  // why: opt-in "vista pizarra completa" para /lists/:id (docs/deferred/
  //      lists-images.md) — sólo restila esta instancia vía clase de host,
  //      nunca toca los --mc-* tokens compartidos. Default false para el
  //      resto de consumidores (notas, tareas, escritos, etc.).
  readonly chalkboardStyle = input<boolean>(false);
  // why: kind de la entidad activa (ej. 'note', 'goal') — necesario para
  //      registrar el extremo `from` de una Relation al vincular desde el
  //      editor (§10bis). Vacío = "Vincular a…" no crea la Relation (sólo
  //      pasaría en un consumidor nuevo de mc-editor que no lo declare).
  readonly entityKind = input<string>('');
  // why: marcador de párrafo — opt-in porque el resto de entidades que usan
  //      mc-editor (notas, tareas, etc.) no lo necesitan. Ver book-reader/
  //      chapter-editor-pane, únicos consumidores hoy.
  readonly bookmarkable = input<boolean>(false);
  readonly bookmarkedBlockId = input<string | null>(null);
  // why: id del bloque que está leyendo TtsService — null cuando no hay
  //      lectura en curso. Ver tts-highlight.ext.ts para el porqué de la
  //      decoration en vez de una clase puesta a mano.
  readonly ttsHighlightBlockId = input<string | null>(null);
  // why: which actions sit on the selection bar vs. behind its "more" button —
  //      see bubble-menu.actions.ts. Both presets offer the same actions.
  readonly selectionMenu = input<SelectionMenuPreset>('default');
  // why: 'none' for hosts that draw their own chrome with the public methods
  //      below (book reader). Inside mc-entity-editor the inline button hides
  //      by itself, no need to set this.
  readonly tools = input<'inline' | 'none'>('inline');
  readonly valueChange = output<JSONContent>();
  readonly draftSaved = output<number>();
  readonly bookmarkToggle = output<string>();

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  private readonly bubbleRef = viewChild(BubbleMenuComponent);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly reader = inject(ImageReaderService);
  private readonly i18n = inject(I18nService);
  private readonly drafts = inject(DraftsService);
  private readonly comments = inject(CommentsService);
  private readonly relations = inject(RelationsService);
  private readonly router = inject(Router);
  private readonly typewriterMode = inject(TypewriterModeService);
  private readonly hostedTools = inject(EDITOR_TOOLS_HOST, { optional: true }) === true;

  private suppressEmit = false;
  private pendingLinkRange: { from: number; to: number; text: string } | null = null;

  protected readonly selection = new SelectionMenuController({
    editor: () => this.editor,
    text: () => this.host().nativeElement,
    hasActions: () => this.editable() || this.commentsAvailable(),
  });
  protected readonly pickerOpen = signal(false);
  protected readonly linkPickerOpen = signal(false);
  protected readonly view = signal<'clean' | 'combined'>('clean');
  protected readonly commentsIndexOpen = signal(false);
  protected readonly draftsIndexOpen = signal(false);
  protected readonly draftFocusId = signal<string | null>(null);
  protected readonly empty = signal(false);
  private readonly draftMarks = signal<readonly DiffMark[]>([]);

  protected readonly draftSession = new DraftSessionController({
    drafts: this.drafts,
    editor: () => this.editor,
    currentValue: () => this.value(),
    entityId: () => this.entityId(),
    entityTitle: () => this.entityTitle(),
    restoreView: (doc) => this.replaceContent(doc),
    onSaved: (n) => {
      this.draftSaved.emit(n);
      void this.loadDraftMarks(this.entityId());
    },
  });
  protected readonly commentsCoord = new EditorCommentsCoordinator({
    comments: this.comments,
    entityId: () => this.entityId(),
    entityTitle: () => this.entityTitle(),
    pushClouds: (list) => this.pushMeta(COMMENT_CLOUDS_META_KEY, list),
    t: (key) => this.i18n.t(key),
  });
  protected readonly commentPopover = this.commentsCoord.popover;
  protected readonly commentsAvailable = computed(() => this.entityId().length > 0);
  protected readonly branchWriteMode = computed<BranchWriteMode>(() => {
    if (this.draftSession.active()) return 'draft';
    return this.commentPopover() !== null ? 'comment' : null;
  });
  protected readonly showInlineTools = computed(
    () =>
      !this.hostedTools &&
      this.tools() === 'inline' &&
      (this.editable() || this.commentsAvailable()),
  );
  // why: on touch screens the system's own copy/paste bar takes the space
  //      right above the selection.
  protected readonly bubbleSide =
    typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'below' : 'above';
  protected readonly selectionAnchorFn: FloatingAnchorFn = () => this.selection.anchor();
  protected readonly commentAnchorFn: FloatingAnchorFn = () => {
    const popover = this.commentPopover();
    if (!popover) return null;
    return popover.mode === 'new'
      ? this.selection.anchor()
      : cloudAnchor(this.host().nativeElement, popover.commentId, this.selection.clip());
  };

  constructor() {
    super();
    afterNextRender(() => this.mount());
  }

  // ── EditorHandle ─────────────────────────────────────────────────────
  isEditable(): boolean {
    return this.editable();
  }
  hasImageGalleries(): boolean {
    return this.reader.summaries().length > 0;
  }
  areCommentsAvailable(): boolean {
    return this.commentsAvailable();
  }
  isCombinedView(): boolean {
    return this.view() === 'combined';
  }
  isTypewriterActive(): boolean {
    return this.typewriterMode.active();
  }
  openImagePicker(): void {
    this.pickerOpen.set(true);
  }
  toggleTypewriterMode(): void {
    this.typewriterMode.toggle();
  }
  toggleCombinedView(): void {
    this.setView(this.isCombinedView() ? 'clean' : 'combined');
  }
  openCommentsIndex(): void {
    this.setView('combined');
    this.draftsIndexOpen.set(false);
    this.commentsIndexOpen.set(true);
  }
  openDraftsIndex(): void {
    this.setView('combined');
    this.commentsIndexOpen.set(false);
    this.draftsIndexOpen.set(true);
  }

  // why: buttons outside the editor (unlike Alt+C/Alt+P, pressed while a
  //      selection is naturally active) can be clicked with no selection —
  //      expose this so callers can disable instead of silently no-op'ing.
  hasCommentableSelection(): boolean {
    return this.selection.hasSelection();
  }

  // why: public so external chrome (the book reader) can trigger the same
  //      comment/propose flow Alt+C/Alt+P and the selection menu use.
  triggerComment(): void {
    this.selection.close();
    const ed = this.editor;
    if (!ed || !this.commentsAvailable() || ed.state.selection.empty) return;
    this.persistBlockIds();
    this.setView('combined');
    // 19.16e-iii — a selection crossing blocks reports a span instead of a
    //      single blockId/range pair.
    const span = blockSpanAtSelection(ed);
    this.commentsCoord.openNew(
      span ? null : blockIdAtSelection(ed),
      span ? null : rangeWithinBlockAtSelection(ed),
      span,
    );
  }

  triggerPropose(): void {
    this.selection.close();
    const ed = this.editor;
    if (!ed || !this.editable() || !this.commentsAvailable() || ed.state.selection.empty) return;
    this.persistBlockIds();
    this.setView('combined');
    this.draftSession.start();
    ed.commands.focus();
  }

  // why: a diferencia de propose/comment, vincular no es una operación de
  //      rama (§10bis) — funciona igual en cualquier vista, con o sin
  //      selección (sin selección inserta el chip en el cursor). Guarda
  //      from/to/text ahora porque abrir el picker le saca el foco al
  //      editor y la selección de ProseMirror puede colapsar.
  triggerLink(): void {
    this.selection.close();
    const ed = this.editor;
    if (!ed) return;
    const { from, to } = ed.state.selection;
    this.openLinkPickerFor(from, to, ed.state.doc.textBetween(from, to, ' '));
  }

  // ── Template handlers ────────────────────────────────────────────────
  protected onSelectionAction(action: SelectionAction): void {
    const run: Readonly<Record<SelectionAction, () => void>> = {
      bold: () => this.format.bold(),
      italic: () => this.format.italic(),
      heading2: () => this.format.heading(2),
      heading3: () => this.format.heading(3),
      heading4: () => this.format.heading(4),
      citation: () => this.format.citation(),
      bulletList: () => this.format.bulletList(),
      orderedList: () => this.format.orderedList(),
      highlight: () => undefined,
      link: () => this.triggerLink(),
      comment: () => this.triggerComment(),
      propose: () => this.triggerPropose(),
    };
    run[action]();
  }

  private setView(next: 'clean' | 'combined'): void {
    if (this.view() === next) return;
    if (this.draftSession.active() && next === 'clean') void this.draftSession.end();
    this.view.set(next);
    if (next === 'clean') {
      this.commentsCoord.dismiss();
      this.commentsIndexOpen.set(false);
      this.draftsIndexOpen.set(false);
    }
  }

  protected onDraftMarksChange(marks: readonly DiffMark[]): void {
    this.draftMarks.set(marks);
  }

  protected onAcceptApply(next: JSONContent): void {
    this.replaceContent(next);
    this.valueChange.emit(next);
    void this.loadDraftMarks(this.entityId());
  }

  protected onPicked(payload: { galleryId: string; imageId: string; alt: string }): void {
    this.pickerOpen.set(false);
    this.format.image(payload);
  }

  protected dismissComment(): void {
    this.commentsCoord.dismiss();
    this.editor?.commands.focus();
  }

  private openLinkPickerFor(from: number, to: number, text: string): void {
    this.pendingLinkRange = { from, to, text };
    this.linkPickerOpen.set(true);
  }

  protected onEntityLinked(picked: EntityLinkPicked): void {
    this.linkPickerOpen.set(false);
    const range = this.pendingLinkRange;
    this.pendingLinkRange = null;
    const ed = this.editor;
    if (!ed || !range) return;
    const chip = {
      type: ENTITY_REF_NAME,
      attrs: { kind: picked.kind, entityId: picked.id, label: picked.label },
    };
    // why: linking a phrase must not eat it — the chip goes right after. With
    //      no phrase the range is the cursor, or the "@" that opened the picker.
    const chain = ed.chain().focus();
    if (range.text) chain.insertContentAt(range.to, [{ type: 'text', text: ' ' }, chip]).run();
    else chain.insertContentAt({ from: range.from, to: range.to }, chip).run();
    const kind = this.entityKind();
    const id = this.entityId();
    if (kind && id) {
      void this.relations.create({
        from: { kind, id },
        to: { kind: picked.kind, id: picked.id },
        origin: 'editor',
        contextSnippet: range.text,
      });
    }
  }

  // 19.16e-iv — clicking the inline ghost widget for an insertion-only
  //      diff-mark opens the drafts popover pre-selected on that mark.
  private onDraftInsertClick(markId: string): void {
    this.draftFocusId.set(markId);
    this.draftsIndexOpen.set(true);
  }

  // ── Document listeners ───────────────────────────────────────────────
  protected onShortcut(event: KeyboardEvent): void {
    if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!this.selection.contains(event.target)) return;
    const key = event.key.toLowerCase();
    // why: Alt+F10 is the standard way into a contextual toolbar — Tab can't
    //      be relied on, inside a list it indents instead of moving focus.
    if (key === 'f10') this.bubbleRef()?.focusFirst();
    else if (key === 'c') this.triggerComment();
    else if (key === 'p') this.triggerPropose();
    else return;
    event.preventDefault();
  }

  protected onEscape(event: Event): void {
    if (this.selection.open()) {
      event.preventDefault();
      this.selection.close();
      return void this.editor?.commands.focus();
    }
    if (this.commentPopover() !== null) {
      event.preventDefault();
      return this.dismissComment();
    }
    if (this.commentsIndexOpen() || this.draftsIndexOpen()) {
      event.preventDefault();
      this.commentsIndexOpen.set(false);
      return this.draftsIndexOpen.set(false);
    }
    if (this.draftSession.active()) {
      event.preventDefault();
      void this.draftSession.end();
    }
  }

  protected onDocumentMouseDown(event: MouseEvent): void {
    if (!this.selection.onMouseDown(event.target)) return;
    if (this.draftSession.active()) void this.draftSession.end();
    const inPopover = (event.target as HTMLElement | null)?.closest?.('mc-comment-popover');
    if (this.commentPopover() !== null && !inPopover) this.commentsCoord.dismiss();
  }

  // ── ProseMirror wiring ───────────────────────────────────────────────
  // why: overlays drawn over the text (clouds, draft marks, bookmark, TTS,
  //      typewriter) are real ProseMirror decorations — DOM injected by hand
  //      disappears on the next transaction. The component only pushes data
  //      as metadata; each plugin decides how to draw it.
  private pushMeta(key: string, payload: unknown): void {
    const view = this.editor?.view;
    view?.dispatch(view.state.tr.setMeta(key, payload));
  }

  private async loadDraftMarks(id: string): Promise<void> {
    if (!id) return this.draftMarks.set([]);
    const file = await this.drafts.read(id);
    if (this.entityId() === id) this.draftMarks.set(file.marks);
  }

  private replaceContent(doc: JSONContent): void {
    const ed = this.editor;
    if (!ed) return;
    this.suppressEmit = true;
    ed.commands.setContent(doc, { emitUpdate: false });
    this.suppressEmit = false;
    this.empty.set(ed.isEmpty);
  }

  // why: documents written before block ids existed get theirs on open, only in
  //      memory. Whatever is about to point at a block (comment, proposal,
  //      bookmark) needs that id on disk too, or it would be orphaned.
  private persistBlockIds(): void {
    const json = this.editor?.getJSON();
    if (!json || !this.editable() || this.draftSession.active()) return;
    if (!jsonEquals(json, this.value())) this.valueChange.emit(json);
  }

  private onEditorUpdate(ed: Editor): void {
    this.format.refresh(ed);
    this.empty.set(ed.isEmpty);
    if (this.suppressEmit) return;
    const json = ed.getJSON();
    if (this.draftSession.captureUpdate(json)) return;
    this.valueChange.emit(json);
  }

  private onEditorSelectionUpdate(ed: Editor): void {
    this.format.refresh(ed);
    this.selection.onSelection(ed);
  }

  private mount(): void {
    // why: extensions like block-id can normalize the doc (e.g. assign
    // missing ids) via an appendTransaction right after construction, which
    // fires onUpdate for content nobody actually edited — suppress it same
    // as any other programmatic setContent, or the UI flashes "unsaved".
    this.suppressEmit = true;
    this.editor = createEditorInstance({
      element: this.host().nativeElement,
      reader: this.reader,
      initialContent: this.value(),
      editable: this.editable(),
      contentAriaLabel: this.i18n.t('editor.contentAria'),
      citationAttributionPlaceholders: {
        author: () => this.i18n.t('editor.citation.authorPlaceholder'),
        year: () => this.i18n.t('editor.citation.yearPlaceholder'),
      },
      onCloudClick: (id) => this.commentsCoord.openExisting(id),
      cloudAriaLabel: () => this.i18n.t('editor.cloud.aria'),
      onDraftInsertClick: (markId) => this.onDraftInsertClick(markId),
      draftInsertAriaLabel: () => this.i18n.t('editor.draftInsert.aria'),
      onUpdate: (ed) => this.onEditorUpdate(ed),
      onSelectionUpdate: (ed) => this.onEditorSelectionUpdate(ed),
      getComments: () => this.commentsCoord.list(),
      onRangesMapped: (updates) => this.commentsCoord.applyRangeUpdates(updates),
      isBookmarkable: () => this.bookmarkable(),
      onBookmarkToggle: (blockId) => {
        this.persistBlockIds();
        this.bookmarkToggle.emit(blockId);
      },
      bookmarkPinAriaLabel: () => this.i18n.t('editor.bookmark.set'),
      bookmarkMarkerAriaLabel: () => this.i18n.t('editor.bookmark.unset'),
      onEntityRefOpen: (ref) =>
        void this.router.navigate([...routeFor(ref.kind, ref.entityId, ref.label)]),
      // why: "@" at a word boundary opens the same picker as "Vincular"; the
      //      range is just that character, with no context snippet.
      onEntityMentionTrigger: (range) => this.openLinkPickerFor(range.from, range.to, ''),
    });
    this.suppressEmit = false;
    this.empty.set(this.editor.isEmpty);
    this.syncInputs();

    this.destroyRef.onDestroy(() => {
      void this.draftSession.flushPending();
      this.editor?.destroy();
      this.editor = null;
    });
  }

  private syncInputs(): void {
    const opts = { injector: this.injector };
    // why: `false` — by default TipTap reports the switch as a content update,
    //      so merely opening an entity marked it unsaved and rewrote it.
    effect(() => this.editor?.setEditable(this.editable(), false), opts);
    effect(() => void this.commentsCoord.loadFor(this.entityId()), opts);
    effect(() => void this.loadDraftMarks(this.entityId()), opts);
    effect(() => {
      const next = this.value();
      const ed = this.editor;
      if (!ed || this.draftSession.active() || jsonEquals(ed.getJSON(), next)) return;
      this.replaceContent(next);
    }, opts);
    const combined = (): boolean => this.view() === 'combined';
    const push = (key: string, read: () => unknown): void => {
      effect(() => this.pushMeta(key, read()), opts);
    };
    push(COMMENT_CLOUDS_META_KEY, () => (combined() ? this.commentsCoord.list() : []));
    // why: unlike the clouds (only drawn in `combined`), range mapping must
    //      track edits in every view — the user keeps typing in `clean` while
    //      a comment stays anchored.
    push(COMMENT_RANGE_MAPPING_META_KEY, () => this.commentsCoord.list());
    push(DRAFT_DECORATIONS_META_KEY, () => (combined() ? this.draftMarks() : []));
    push(BOOKMARK_PIN_META_KEY, () => this.bookmarkedBlockId());
    push(TTS_HIGHLIGHT_META_KEY, () => this.ttsHighlightBlockId());
    push(TYPEWRITER_FOCUS_META_KEY, () => this.typewriterMode.active());
  }
}
