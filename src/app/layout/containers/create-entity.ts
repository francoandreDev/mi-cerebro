import type { EntityKind } from '@core/search/search.types';
import { entitySlugSegment } from '@core/routing/entity-slug';
import type { BooksService } from '@features/books/services/books.service';
import type { FilesService } from '@features/files/services/files.service';
import type { GoalsService } from '@features/goals/services/goals.service';
import type { GalleriesService } from '@features/images/services/galleries.service';
import type { ListsService } from '@features/lists/services/lists.service';
import type { NotesService } from '@features/notes/services/notes.service';
import type { TasksService } from '@features/tasks/services/tasks.service';
import type { WritingsService } from '@features/writings/services/writings.service';

export interface EntityServices {
  readonly notes: NotesService;
  readonly tasks: TasksService;
  readonly goals: GoalsService;
  readonly lists: ListsService;
  readonly writings: WritingsService;
  readonly books: BooksService;
  readonly galleries: GalleriesService;
  readonly files: FilesService;
}

type RouteCommands = readonly [string, string];

const CREATORS: Partial<Record<EntityKind, (s: EntityServices) => Promise<RouteCommands>>> = {
  note: async (s) => detail('/notes', await s.notes.create('')),
  task: async (s) => detail('/tasks', await s.tasks.create('')),
  goal: async (s) => detail('/goals', await s.goals.create('')),
  list: async (s) => detail('/lists', await s.lists.create('')),
  writing: async (s) => detail('/writings', await s.writings.create('')),
  book: async (s) => detail('/books', await s.books.createBook(''), 'libro'),
  image: async (s) => detail('/images', await s.galleries.createGallery(''), 'galeria'),
  file: async (s) => detail('/files', await s.files.createCollection(''), 'coleccion'),
};

const detail = (
  route: string,
  entity: { readonly id: string; readonly title: string },
  fallback?: string,
): RouteCommands => [route, entitySlugSegment(entity.title, entity.id, fallback)];

/** Creates an empty entity and returns its detail route; null when the kind has no detail page. */
export const createEntity = async (
  kind: EntityKind,
  services: EntityServices,
): Promise<RouteCommands | null> => (await CREATORS[kind]?.(services)) ?? null;

/** False for kinds created in place on their own page (reminders, tags). */
export const canCreateEntity = (kind: EntityKind): boolean => kind in CREATORS;
