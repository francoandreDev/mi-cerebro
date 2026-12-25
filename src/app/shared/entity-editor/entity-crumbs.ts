export interface EntityCrumb {
  readonly label: string;
  readonly link: readonly string[];
  readonly queryParams?: Readonly<Record<string, string>>;
}

// Section root plus one crumb per folder level, matching the `?folder=` param
// every section's index reads.
export const entityCrumbs = (
  sectionLabel: string,
  sectionRoute: string,
  folder: string,
): readonly EntityCrumb[] => {
  const parts = folder.split('/').filter((p) => p.length > 0);
  return [
    { label: sectionLabel, link: [sectionRoute] },
    // why: folders are stored as lowercase slugs; only the label is dressed up.
    ...parts.map((name, i) => ({
      label: name.charAt(0).toUpperCase() + name.slice(1),
      link: [sectionRoute],
      queryParams: { folder: parts.slice(0, i + 1).join('/') },
    })),
  ];
};
