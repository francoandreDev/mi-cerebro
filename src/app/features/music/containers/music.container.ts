import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  Injector,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { NowPlayingViewService } from '@core/music/now-playing-view.service';
import { PlayerService } from '@core/music/player.service';
import { IconComponent } from '@shared/icon/icon.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import type { Playlist } from '../models/music.types';
import { MusicImportService } from '../services/music-import.service';
import { MusicLibraryService } from '../services/music-library.service';
import { PlaylistsService } from '../services/playlists.service';

import { AddMusicContainer } from './add-music.container';
import { AlbumLibraryContainer } from './album-library.container';
import { TRACK_DRAG_MIME, hasFiles, hasType } from './music.dnd';
import { registerMusicShortcuts } from './music.shortcuts';
import { registerMusicTutorials } from './music.tutorial';
import { NowPlayingContainer } from './now-playing.container';
import { PlaylistEditorContainer } from './playlist-editor.container';
import { PlaylistsPanelContainer } from './playlists-panel.container';
import { QueuePanelContainer } from './queue-panel.container';

// why: dragging a song over the "Playlists" option opens that view, so the drop
//      targets become reachable. The delay avoids switching when just passing by.
const VIEW_SWITCH_DELAY_MS = 350;
const COMPACT_BELOW = 680;
const MEDIUM_BELOW = 900;

type LibraryView = 'albums' | 'playlists';
type Panel = 'player' | 'library' | 'queue';

@Component({
  selector: 'mc-music',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AddMusicContainer,
    AlbumLibraryContainer,
    EmptyStateComponent,
    IconComponent,
    NowPlayingContainer,
    PageHeaderComponent,
    PlaylistEditorContainer,
    PlaylistsPanelContainer,
    QueuePanelContainer,
    SegmentedComponent,
    TextFieldComponent,
  ],
  templateUrl: './music.container.html',
  styleUrl: './music.container.css',
  host: {
    '[class.compact]': 'compact()',
    '[class.medium]': 'medium()',
    '[class.player-only]': "compact() && panel() === 'player'",
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
})
export class MusicContainer {
  private readonly playlists = inject(PlaylistsService);
  private readonly library = inject(MusicLibraryService);
  private readonly player = inject(PlayerService);
  private readonly imports = inject(MusicImportService);
  private readonly nowPlayingView = inject(NowPlayingViewService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly searchField = viewChild(TextFieldComponent);
  private readonly editor = viewChild(PlaylistEditorContainer);

  protected readonly view = signal<LibraryView>('albums');
  protected readonly active = signal<Playlist | null>(null);
  protected readonly query = signal('');
  protected readonly dropping = signal(false);
  private readonly width = signal(window.innerWidth);
  private readonly chosenPanel = signal<Panel>('player');
  private viewSwitchTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly compact = computed(() => this.width() < COMPACT_BELOW);
  protected readonly medium = computed(() => !this.compact() && this.width() < MEDIUM_BELOW);
  protected readonly libraryEmpty = computed(() => this.library.tracks().length === 0);
  protected readonly hasTrack = computed(() => this.player.currentTrack() !== null);
  protected readonly queueCount = computed(() => this.player.queue().trackIds.length);
  /** Phones show one panel at a time: what is playing first, if anything is. */
  protected readonly panel = computed<Panel>(() =>
    this.hasTrack() ? this.chosenPanel() : 'library',
  );
  protected readonly openPlaylist = computed(() =>
    this.view() === 'playlists' ? this.active() : null,
  );
  protected readonly welcome = computed(() => this.libraryEmpty() && this.view() === 'albums');
  protected readonly playerShown = computed(() =>
    this.compact() ? this.panel() === 'player' : this.openPlaylist() === null && !this.welcome(),
  );
  protected readonly viewOptions = computed(() => [
    { value: 'albums', label: this.t('music.tabs.albums') },
    { value: 'playlists', label: this.t('music.tabs.playlists') },
  ]);
  private readonly activeStamp = computed(() => {
    const id = this.active()?.id;
    return this.playlists.summaries().find((p) => p.id === id)?.updatedAt ?? null;
  });

  constructor() {
    registerMusicTutorials();
    registerMusicShortcuts({
      togglePlay: () => void this.player.toggle(),
      newPlaylist: () => void this.createPlaylist(),
      focusSearch: () => this.focusSearch(),
      togglePlaylistsView: () => this.setView(this.view() === 'albums' ? 'playlists' : 'albums'),
    });
    effect(() => this.nowPlayingView.setInView(this.playerShown() && this.hasTrack()));
    this.openPlayerOnRequest();
    this.keepActiveFresh();

    const resize = new ResizeObserver(() => this.width.set(this.host.clientWidth));
    resize.observe(this.host);
    inject(DestroyRef).onDestroy(() => {
      resize.disconnect();
      this.cancelViewSwitch();
      this.nowPlayingView.setInView(false);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected setView(view: string): void {
    this.view.set(view === 'playlists' ? 'playlists' : 'albums');
    this.query.set('');
    if (this.compact()) this.chosenPanel.set('library');
  }

  protected showPanel(panel: Panel): void {
    this.chosenPanel.set(panel);
  }

  /** The search covers the library, so its results always show in the albums view. */
  protected search(query: string): void {
    this.query.set(query);
    if (query.trim() !== '') this.view.set('albums');
  }

  protected async openPlaylistById(id: string): Promise<void> {
    try {
      this.active.set(await this.playlists.read(id));
    } catch (e) {
      this.errors.report(e);
    }
  }

  protected async createPlaylist(): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      this.active.set(await this.playlists.create(this.t('music.newPlaylistTitle')));
      this.setView('playlists');
      afterNextRender(() => this.editor()?.rename(), { injector: this.injector });
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  protected async onFiles(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    await this.imports.addFiles(files);
  }

  protected onViewDragOver(event: DragEvent): void {
    if (!hasType(event, TRACK_DRAG_MIME)) return;
    const option = (event.target as HTMLElement).closest('button');
    if (option?.textContent?.trim() !== this.t('music.tabs.playlists')) {
      return this.cancelViewSwitch();
    }
    event.preventDefault();
    if (this.view() === 'playlists' || this.viewSwitchTimer !== null) return;
    this.viewSwitchTimer = setTimeout(() => {
      this.viewSwitchTimer = null;
      this.setView('playlists');
    }, VIEW_SWITCH_DELAY_MS);
  }

  protected cancelViewSwitch(): void {
    if (this.viewSwitchTimer !== null) clearTimeout(this.viewSwitchTimer);
    this.viewSwitchTimer = null;
  }

  protected onDragOver(event: DragEvent): void {
    if (!hasFiles(event)) return;
    event.preventDefault();
    this.dropping.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    if (!this.host.contains(event.relatedTarget as Node | null)) this.dropping.set(false);
  }

  protected async onDrop(event: DragEvent): Promise<void> {
    if (!hasFiles(event)) return;
    event.preventDefault();
    this.dropping.set(false);
    await this.imports.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  private focusSearch(): void {
    if (this.compact()) this.chosenPanel.set('library');
    afterNextRender(() => this.searchField()?.focus(), { injector: this.injector });
  }

  // why: the bottom bar's title asks for the full player, also from this very page.
  private openPlayerOnRequest(): void {
    const seen = this.nowPlayingView.openRequests();
    effect(() => {
      if (this.nowPlayingView.openRequests() === seen) return;
      untracked(() => {
        this.setView('albums');
        this.chosenPanel.set('player');
      });
    });
  }

  // why: the open playlist also changes from outside its editor — songs dropped on its
  //      row, songs deleted from the library, the playlist itself removed.
  private keepActiveFresh(): void {
    effect(() => {
      const stamp = this.activeStamp();
      const active = untracked(this.active);
      if (active === null || stamp === active.updatedAt) return;
      if (stamp === null) this.active.set(null);
      else untracked(() => void this.openPlaylistById(active.id));
    });
  }
}
