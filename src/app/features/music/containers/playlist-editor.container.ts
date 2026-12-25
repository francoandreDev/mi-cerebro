import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';

import type { Playlist, Track } from '../models/music.types';
import { MusicLibraryService } from '../services/music-library.service';
import { PlaylistsService } from '../services/playlists.service';
import { totalDuration } from '../utils/music-format';
import { moveItem } from '../utils/reorder';

import { PLAYLIST_REORDER_MIME, hasType } from './music.dnd';
import { PlaylistAddSongsContainer } from './playlist-add-songs.container';
import { PlaylistTrackRowContainer } from './playlist-track-row.container';

@Component({
  selector: 'mc-playlist-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    IconComponent,
    MenuButtonComponent,
    PlaylistAddSongsContainer,
    PlaylistTrackRowContainer,
    TagPickerComponent,
  ],
  templateUrl: './playlist-editor.container.html',
  styleUrl: './playlist-editor.container.css',
})
export class PlaylistEditorContainer {
  private readonly library = inject(MusicLibraryService);
  private readonly playlists = inject(PlaylistsService);
  private readonly player = inject(PlayerService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly name = viewChild.required<ElementRef<HTMLInputElement>>('name');

  readonly playlist = input.required<Playlist>();
  readonly compact = input(false);
  readonly changed = output<Playlist>();
  readonly closed = output<void>();

  protected readonly availableTags = this.tagsService.tags;
  protected readonly currentTrackId = this.player.currentTrackId;
  protected readonly isPlaying = this.player.isPlaying;
  protected readonly picking = signal(false);
  protected readonly editingTags = signal(false);
  protected readonly dragOverIndex = signal<number | null>(null);
  protected readonly confirm = new ConfirmController();
  private saving: Promise<void> = Promise.resolve();
  private readonly playlistId = computed(() => this.playlist().id);

  protected readonly tracks = computed<readonly Track[]>(() => {
    const byId = new Map(this.library.tracks().map((t) => [t.id, t] as const));
    return this.playlist().trackIds.flatMap((id) => byId.get(id) ?? []);
  });
  protected readonly meta = computed(() => {
    const tracks = this.tracks();
    const count =
      tracks.length === 1
        ? this.t('music.album.tracksCountOne')
        : this.t('music.album.tracksCount').replace('{n}', String(tracks.length));
    const total = totalDuration(tracks);
    return total === null ? count : `${count}, ${total}`;
  });
  protected readonly options = computed<readonly MenuOption[]>(() => [
    {
      key: 'favorite',
      label: this.t('music.favorite'),
      icon: 'star',
      checked: this.playlist().favorite === true,
    },
    { key: 'rename', label: this.t('music.playlist.rename'), icon: 'pencil-simple' },
    { key: 'tags', label: this.t('music.nowPlaying.tags'), icon: 'tag' },
    { key: 'close', label: this.t('music.playlist.close'), icon: 'x' },
    {
      key: 'delete',
      label: this.t('common.delete'),
      icon: 'trash',
      danger: true,
      separator: true,
    },
  ]);

  constructor() {
    effect(() => {
      this.playlistId();
      this.picking.set(false);
      this.editingTags.set(false);
    });
  }

  /** Puts the cursor on the name with its text selected. */
  rename(): void {
    const input = this.name().nativeElement;
    input.focus();
    input.select();
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onOption(key: string): void {
    if (key === 'favorite') void this.patch((p) => ({ favorite: p.favorite !== true }));
    else if (key === 'rename') this.rename();
    else if (key === 'tags') this.editingTags.update((open) => !open);
    else if (key === 'close') this.closed.emit();
    else if (key === 'delete') this.askDelete();
  }

  protected async playFrom(index: number, shuffled = false): Promise<void> {
    const ids = this.tracks().map((t) => t.id);
    await this.player.playPlaylist(ids, index, this.playlist().id, shuffled || undefined);
  }

  protected playShuffled(): Promise<void> {
    return this.playFrom(Math.floor(Math.random() * this.tracks().length), true);
  }

  protected async playTrack(index: number): Promise<void> {
    if (this.tracks()[index]?.id === this.currentTrackId()) await this.player.toggle();
    else await this.playFrom(index);
  }

  protected add(trackId: string): void {
    void this.patch(({ trackIds }) => ({
      trackIds: trackIds.includes(trackId) ? trackIds : [...trackIds, trackId],
    }));
  }

  protected remove(trackId: string): void {
    void this.patch((p) => ({ trackIds: p.trackIds.filter((id) => id !== trackId) }));
  }

  // why: a playlist can hold ids of songs missing from the library, which are not
  //      drawn; positions on screen are translated back to positions in the file.
  protected moveTrack(trackId: string, toVisible: number): void {
    const target = this.tracks()[toVisible];
    if (!target || target.id === trackId) return;
    void this.patch(({ trackIds: ids }) => ({
      trackIds: moveItem(ids, ids.indexOf(trackId), ids.indexOf(target.id)) ?? ids,
    }));
  }

  protected onDragStart(trackId: string, event: DragEvent): void {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData(PLAYLIST_REORDER_MIME, trackId);
    event.dataTransfer.effectAllowed = 'move';
  }

  protected onDragOver(index: number, event: DragEvent): void {
    if (!event.dataTransfer || !hasType(event, PLAYLIST_REORDER_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    this.dragOverIndex.set(index);
  }

  protected onDrop(index: number, event: DragEvent): void {
    this.dragOverIndex.set(null);
    if (!hasType(event, PLAYLIST_REORDER_MIME)) return;
    event.preventDefault();
    this.moveTrack(event.dataTransfer?.getData(PLAYLIST_REORDER_MIME) ?? '', index);
  }

  protected async addTag(label: string): Promise<void> {
    try {
      const tag = await this.tagsService.touch(label);
      await this.patch((p) => ({ tags: p.tags.includes(tag.id) ? p.tags : [...p.tags, tag.id] }));
    } catch (e) {
      this.errors.report(e);
    }
  }

  protected removeTag(id: string): void {
    void this.patch((p) => ({ tags: p.tags.filter((t) => t !== id) }));
  }

  protected setTitle(value: string): void {
    void this.patch(() => ({ title: value.trim() }));
  }

  // why: two quick edits (adding songs one after another) must not both start from the
  //      same copy, or the second would undo the first. Each one waits for the previous
  //      save and applies over its result.
  private patch(change: (current: Playlist) => Partial<Playlist>): Promise<void> {
    const id = this.playlist().id;
    this.saving = this.saving.then(async () => {
      try {
        await this.workspace.ensureWritable();
        const saved = await this.playlists.read(id);
        this.changed.emit(await this.playlists.save({ ...saved, ...change(saved) }));
      } catch (e) {
        this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
      }
    });
    return this.saving;
  }

  private askDelete(): void {
    const { id, title } = this.playlist();
    this.confirm.ask(
      {
        title: this.t('music.confirm.deletePlaylist.title'),
        message: this.t('music.deletePlaylistConfirm').replace(
          '{title}',
          title || this.t('music.untitledPlaylist'),
        ),
        confirmLabel: this.t('music.confirm.deletePlaylist.confirm'),
        cancelLabel: this.t('music.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.playlists.deleteToTrash(id);
          this.closed.emit();
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }
}
