export const TRACK_DRAG_MIME = 'application/x-mc-track-ids';
export const PLAYLIST_REORDER_MIME = 'application/x-mc-playlist-reorder';

export function hasType(event: DragEvent, type: string): boolean {
  return event.dataTransfer?.types.includes(type) === true;
}

export function hasFiles(event: DragEvent): boolean {
  return hasType(event, 'Files');
}
