const onlyImages = (files: readonly File[]): readonly File[] =>
  files.filter((f) => f.type.startsWith('image/'));

export const imagesFromDrop = (event: DragEvent): readonly File[] =>
  onlyImages(Array.from(event.dataTransfer?.files ?? []));

// why: pasting inside a field must keep pasting text into that field.
export const imagesFromPaste = (event: ClipboardEvent): readonly File[] => {
  const target = event.target as HTMLElement | null;
  if (target?.closest('input, textarea, [contenteditable="true"], [contenteditable=""]')) return [];
  return onlyImages(Array.from(event.clipboardData?.files ?? []));
};

export const takeFiles = (event: Event): readonly File[] => {
  const field = event.target as HTMLInputElement;
  const files = Array.from(field.files ?? []);
  // why: clearing it lets the same file be picked twice in a row.
  field.value = '';
  return files;
};
