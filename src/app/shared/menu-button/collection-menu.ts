import type { TranslationKey } from '@core/i18n/i18n.types';
import type { MenuOption } from './menu-button.component';

interface CollectionMenuState {
  readonly t: (key: TranslationKey, params?: Record<string, string>) => string;
  readonly dataOpen: boolean;
  readonly editable: boolean;
  readonly folders: readonly string[];
  readonly currentFolder: string;
  readonly deleteLabel: string;
  /** Options only one of the features has, shown before the folders. */
  readonly extra?: readonly MenuOption[];
}

// "Más" of a file collection or an image gallery.
/** Keys are `action:value`: data, move:<folder>, delete, plus whatever `extra` adds. */
export const collectionMenu = (state: CollectionMenuState): readonly MenuOption[] => {
  const { t } = state;
  const options: MenuOption[] = [
    { key: 'data:', label: t('media.dataToggle'), icon: 'tag', checked: state.dataOpen },
  ];
  if (!state.editable) return options;
  options.push(...(state.extra ?? []));
  for (const folder of ['', ...state.folders]) {
    if (folder === state.currentFolder) continue;
    options.push({
      key: `move:${folder}`,
      label: folder === '' ? t('media.moveToRoot') : t('media.moveTo', { folder }),
      icon: 'folder',
    });
  }
  options.push({
    key: 'delete:',
    label: state.deleteLabel,
    icon: 'trash',
    danger: true,
    separator: true,
  });
  return options;
};
