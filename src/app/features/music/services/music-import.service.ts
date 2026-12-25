import { Injectable, inject, signal } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';

import { MusicLibraryService } from './music-library.service';
import { YoutubeDownloadService } from './youtube-download.service';

/** Every way of adding music (file picker, drop on the page, YouTube) ends here. */
@Injectable({ providedIn: 'root' })
export class MusicImportService {
  private readonly library = inject(MusicLibraryService);
  private readonly youtube = inject(YoutubeDownloadService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);

  readonly youtubeAvailable = this.youtube.isAvailable();
  private readonly downloadingSignal = signal(false);
  readonly downloading = this.downloadingSignal.asReadonly();

  async addFiles(files: readonly File[]): Promise<boolean> {
    if (files.length === 0) return false;
    try {
      await this.workspace.ensureWritable();
      await this.library.addTracks(files);
      return true;
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
      return false;
    }
  }

  async addFromYoutube(url: string): Promise<boolean> {
    if (url.trim() === '' || this.downloadingSignal()) return false;
    this.downloadingSignal.set(true);
    try {
      const { file } = await this.youtube.download(url.trim());
      return await this.addFiles([file]);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
      return false;
    } finally {
      this.downloadingSignal.set(false);
    }
  }
}
