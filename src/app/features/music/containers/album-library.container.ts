import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { MenuButtonComponent } from '@shared/menu-button/menu-button.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';

import { MusicLibraryService } from '../services/music-library.service';
import { PlaylistsService } from '../services/playlists.service';
import { type AlbumGroup, groupTracksByAlbum } from '../utils/album-grouping';
import { matchesTrack, trackTitle } from '../utils/music-format';
import { NEW_PLAYLIST, playlistOptions } from '../utils/playlist-options';

import { AlbumGroupContainer } from './album-group.container';
import { TRACK_DRAG_MIME } from './music.dnd';

@Component({
  selector: 'mc-album-library',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AlbumGroupContainer, ConfirmDialogComponent, EmptyStateComponent, MenuButtonComponent],
  templateUrl: './album-library.container.html',
  styleUrl: './album-library.container.css',
})
export class AlbumLibraryContainer {
  private readonly library = inject(MusicLibraryService);
  private readonly playlists = inject(PlaylistsService);
  private readonly player = inject(PlayerService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  readonly query = input('');

  protected readonly currentTrackId = this.player.currentTrackId;
  protected readonly isPlaying = this.player.isPlaying;
  protected readonly selectedIds = signal<ReadonlySet<string>>(new Set());
  protected readonly confirm = new ConfirmController();
  private lastClickedId: string | null = null;

  protected readonly groups = computed(() => {
    const query = this.query();
    return groupTracksByAlbum(this.library.tracks().filter((t) => matchesTrack(t, query)));
  });
  // why: range selection and the play queue both follow the order seen on screen.
  private readonly visibleIds = computed(() =>
    this.groups().flatMap((g) => g.tracks.map((t) => t.id)),
  );

  protected readonly countLabel = computed(() => {
    const n = this.selectedIds().size;
    return n === 1
      ? this.t('music.bulk.selectedCountOne')
      : this.t('music.bulk.selectedCount').replace('{n}', String(n));
  });
  protected readonly playlistOptions = computed(() =>
    playlistOptions(this.playlists.summaries(), (key) => this.t(key)),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  /** Loose songs start folded, unless there is nothing else or one of them matters now. */
  protected isExpanded(group: AlbumGroup): boolean {
    if (group.album !== null || this.groups().length === 1 || this.query().trim() !== '') {
      return true;
    }
    const current = this.currentTrackId();
    return group.tracks.some((t) => t.id === current);
  }

  protected toggleSelect(id: string, range: boolean): void {
    const next = new Set(this.selectedIds());
    const ids = this.visibleIds();
    const from = this.lastClickedId === null ? -1 : ids.indexOf(this.lastClickedId);
    const to = ids.indexOf(id);
    if (range && from >= 0 && to >= 0) {
      ids.slice(Math.min(from, to), Math.max(from, to) + 1).forEach((row) => next.add(row));
    } else if (!next.delete(id)) {
      next.add(id);
    }
    this.lastClickedId = id;
    this.selectedIds.set(next);
  }

  protected clearSelection(): void {
    this.selectedIds.set(new Set());
    this.lastClickedId = null;
  }

  protected async play(id: string): Promise<void> {
    if (this.currentTrackId() === id) return this.player.toggle();
    const ids = this.visibleIds();
    const start = ids.indexOf(id);
    if (start >= 0) await this.player.playPlaylist(ids, start, null);
  }

  protected onDragRow(id: string, event: DragEvent): void {
    if (!event.dataTransfer) return;
    const ids = this.selectedIds().has(id) ? [...this.selectedIds()] : [id];
    event.dataTransfer.setData(TRACK_DRAG_MIME, JSON.stringify(ids));
    event.dataTransfer.effectAllowed = 'copy';
  }

  protected askDelete(ids: readonly string[]): void {
    const single = ids.length === 1 ? this.library.byId(ids[0] ?? '') : null;
    if (ids.length === 0) return;
    this.confirm.ask(
      {
        title: this.t(
          single ? 'music.confirm.deleteTrack.title' : 'music.confirm.bulkDelete.title',
        ),
        message: single
          ? this.t('music.deleteTrackConfirm').replace('{name}', trackTitle(single))
          : this.t('music.bulk.confirmDelete').replace('{n}', String(ids.length)),
        confirmLabel: this.t('music.confirm.deleteTrack.confirm'),
        cancelLabel: this.t('music.confirm.cancel'),
        tone: 'danger',
      },
      () => this.deleteTracks(ids),
    );
  }

  protected deleteSelected(): void {
    this.askDelete([...this.selectedIds()]);
  }

  protected async addSelectedTo(key: string): Promise<void> {
    const ids = [...this.selectedIds()];
    if (ids.length === 0) return;
    try {
      await this.workspace.ensureWritable();
      const target =
        key === NEW_PLAYLIST
          ? (await this.playlists.create(this.t('music.newPlaylistTitle'))).id
          : key;
      await this.playlists.addTracks(target, ids);
      this.clearSelection();
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  private async deleteTracks(ids: readonly string[]): Promise<void> {
    try {
      for (const id of ids) {
        await this.library.removeTrackToTrash(id);
        await this.playlists.removeTrackFromAll(id);
        this.selectedIds.update((set) => new Set([...set].filter((other) => other !== id)));
      }
    } catch (e) {
      this.errors.report(e);
    }
  }
}
