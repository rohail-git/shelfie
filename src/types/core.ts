/**
 * Core type definitions for the 3-layer architecture:
 * Franchise/Universe -> Media Hierarchy -> Atomic Units
 * with cross-cutting Metadata (Genres, Creators, Events)
 */

// ─────────────────────────────────────────────────────────────────
// MEDIUM TYPES (the 7 media types)
// ─────────────────────────────────────────────────────────────────

export type MediumType =
  | 'movie'
  | 'tv'
  | 'anime'
  | 'novel'
  | 'comic'
  | 'manga'
  | 'game';

export const MEDIUM_GROUPS = {
  watch: ['movie', 'tv', 'anime'] as MediumType[],
  read: ['novel', 'comic', 'manga'] as MediumType[],
  play: ['game'] as MediumType[],
} as const;

export type MediumGroup = keyof typeof MEDIUM_GROUPS;

// ─────────────────────────────────────────────────────────────────
// ATOMIC UNITS (what the user actually logs)
// ─────────────────────────────────────────────────────────────────

export interface AtomicUnit {
  id: string;
  medium: MediumType;
  workId: string;
  containerId?: string;
  ordinal: number;
  title: string;
  subtitle?: string;
  externalIds?: Record<string, string>;
  metadata?: AtomicUnitMetadata;
  createdAt: number;
  updatedAt: number;
}

export interface AtomicUnitMetadata {
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────
// CONTAINERS (Smart Containers - self-referencing hierarchy)
// ─────────────────────────────────────────────────────────────────

export type ContainerType =
  | 'film_series' | 'collection'
  | 'season' | 'cour'
  | 'book_series' | 'volume' | 'part'
  | 'series_run' | 'trade_paperback' | 'hardcover' | 'omnibus' | 'story_arc'
  | 'tankobon' | 'manga_arc'
  | 'game_series' | 'dlc' | 'act' | 'campaign'
  | 'franchise' | 'reading_order' | 'custom_list';

export interface Container {
  id: string;
  type: ContainerType;
  workId: string;
  parentContainerId?: string;
  title: string;
  ordinal: number;
  metadata?: ContainerMetadata;
  createdAt: number;
  updatedAt: number;
}

export interface ContainerMetadata {
  totalUnits?: number;
  seasonNumber?: number;
  episodeCount?: number;
  airDateStart?: number;
  airDateEnd?: number;
  volumeNumber?: number;
  issueRange?: [number, number];
  isbn?: string;
  format?: 'tpb' | 'hc' | 'omnibus' | 'digest' | 'floppy';
  actNumber?: number;
  estimatedHours?: number;
  description?: string;
  coverUrl?: string;
}

export interface ContainerUnitLink {
  containerId: string;
  atomicUnitId: string;
  ordinalInContainer: number;
  isOptional?: boolean;
}

// ─────────────────────────────────────────────────────────────────
// MEDIA WORKS (Top-level works)
// ─────────────────────────────────────────────────────────────────

export interface MediaWork {
  id: string;
  medium: MediumType;
  title: string;
  subtitle?: string;
  franchiseId?: string;
  externalIds: Record<string, string>;
  metadata: MediaWorkMetadata;
  status: WorkStatus;
  createdAt: number;
  updatedAt: number;
}

export type WorkStatus =
  | 'ongoing'
  | 'completed'
  | 'cancelled'
  | 'hiatus'
  | 'upcoming'
  | 'ended';

export interface MediaWorkMetadata {
  description?: string;
  coverUrl?: string;
  bannerUrl?: string;
  startYear?: number;
  endYear?: number;
  genres: string[];
  subgenres: string[];
  authorIds: string[];
  totalVolumes?: number;
  publisher?: string;
  writerIds: string[];
  artistIds: string[];
  imprint?: string;
  mangakaIds: string[];
  magazine?: string;
  demographic?: 'shonen' | 'seinen' | 'shojo' | 'josei' | 'kodomo';
  developerIds: string[];
  publisherIds: string[];
  platforms: string[];
  runtime?: number;
  releaseDate?: number;
  totalSeasons?: number;
  totalEpisodes?: number;
  network?: string;
  [key: string]: unknown;
}

// ─────────────────────────────────────────────────────────────────
// FRANCHISE / UNIVERSE (Cross-media umbrella)
// ─────────────────────────────────────────────────────────────────

export interface Franchise {
  id: string;
  title: string;
  description?: string;
  coverUrl?: string;
  workIds: string[];
  createdAt: number;
  updatedAt: number;
}

// ─────────────────────────────────────────────────────────────────
// CREATORS (Cross-cutting metadata)
// ─────────────────────────────────────────────────────────────────

export type CreatorRole =
  | 'author' | 'writer' | 'artist' | 'penciler' | 'inker' | 'colorist' | 'letterer'
  | 'director' | 'producer' | 'showrunner' | 'screenwriter'
  | 'mangaka' | 'illustrator'
  | 'developer' | 'publisher' | 'designer' | 'composer' | 'voice_actor'
  | 'actor' | 'studio' | 'publisher';

export interface Creator {
  id: string;
  name: string;
  role: CreatorRole;
  externalIds?: Record<string, string>;
  metadata?: Record<string, unknown>;
}

export interface WorkCreator {
  workId: string;
  creatorId: string;
  role: CreatorRole;
  isPrimary?: boolean;
}

// ─────────────────────────────────────────────────────────────────
// EVENTS / CUSTOM LISTS (Cross-cutting collections)
// ─────────────────────────────────────────────────────────────────

export interface EventList {
  id: string;
  title: string;
  type: 'event' | 'reading_order' | 'watch_order' | 'custom_list' | 'franchise_timeline';
  description?: string;
  coverUrl?: string;
  entries: EventEntry[];
  isPublic?: boolean;
  createdBy?: string;
  createdAt: number;
  updatedAt: number;
}

export interface EventEntry {
  id: string;
  type: 'atomic_unit' | 'container';
  refId: string;
  ordinal: number;
  note?: string;
}

// ─────────────────────────────────────────────────────────────────
// USER DATA (Logs, Ratings, Progress, Library)
// ─────────────────────────────────────────────────────────────────

export type LogStatus = 'unstarted' | 'in_progress' | 'completed' | 'dropped' | 'on_hold' | 'revisiting';

export interface LogEntry {
  id: string;
  userId: string;
  atomicUnitId: string;
  status: LogStatus;
  progress?: number;
  rating?: number;
  completedAt?: number;
  startedAt?: number;
  sourceContainerId?: string;
  note?: string;
  revisitCount: number;
  previousCompletions?: number[];
  createdAt: number;
  updatedAt: number;
}

export interface UserLibraryEntry {
  id: string;
  userId: string;
  type: 'work' | 'container' | 'atomic_unit';
  refId: string;
  edition?: string;
  format?: 'physical' | 'digital' | 'subscription';
  condition?: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  acquiredAt?: number;
  price?: number;
  currency?: string;
  notes?: string;
  createdAt: number;
}

export interface RatingRollup {
  id: string;
  userId: string;
  type: 'container' | 'work' | 'franchise';
  refId: string;
  calculatedAverage?: number;
  calculatedCount: number;
  manualRating?: number;
  useCalculated: boolean;
  updatedAt: number;
}

// ─────────────────────────────────────────────────────────────────
// QUEUE / DASHBOARD (The "Active Rotation" feed)
// ─────────────────────────────────────────────────────────────────

export interface QueueItem {
  atomicUnitId: string;
  workId: string;
  containerId?: string;
  medium: MediumType;
  workTitle: string;
  workCoverUrl?: string;
  containerTitle?: string;
  unitTitle: string;
  unitSubtitle?: string;
  unitOrdinal: number;
  totalInContainer: number;
  status: LogStatus;
  progress?: number;
  completesContainer?: boolean;
  completesWork?: boolean;
  containerProgress?: number;
  workProgress?: number;
  sortKey: number;
  addedAt: number;
  lastActivityAt: number;
}

export type QueueSection = 'active' | 'up_next' | 'collecting_dust' | 'completed_recently';

export interface QueueState {
  sections: Record<QueueSection, QueueItem[]>;
  lastRefreshed: number;
}

// ─────────────────────────────────────────────────────────────────
// SEARCH & DISCOVERY
// ─────────────────────────────────────────────────────────────────

export type SearchFilter = 'all' | MediumType | MediumGroup;

export interface SearchResult {
  id: string;
  type: 'work' | 'container' | 'franchise';
  medium: MediumType;
  title: string;
  subtitle?: string;
  coverUrl?: string;
  formatBadge?: string;
  year?: number;
  totalUnits?: number;
  userProgress?: number;
  userStatus?: LogStatus;
}

// ─────────────────────────────────────────────────────────────────
// IMPORT / EXPORT
// ─────────────────────────────────────────────────────────────────

export type ImportSource =
  | 'trakt' | 'letterboxd' | 'imdb'
  | 'tvdb' | 'tmdb' | 'mal' | 'anilist' | 'kitsu'
  | 'goodreads' | 'storygraph' | 'openlibrary'
  | 'comicvine' | 'metron' | 'leagueofcomicgeeks'
  | 'backloggd' | 'howlongtobeat' | 'steam' | 'psn' | 'xbox'
  | 'csv' | 'json' | 'custom';

export interface ImportPreview {
  source: ImportSource;
  totalRows: number;
  matched: ImportMatch[];
  unmatched: ImportRow[];
  conflicts: ImportConflict[];
  duplicates: ImportDuplicate[];
}

export interface ImportRow {
  raw: Record<string, string>;
  medium?: MediumType;
  guessedWork?: MediaWork;
}

export interface ImportMatch {
  row: ImportRow;
  work: MediaWork;
  confidence: number;
  matchedBy: 'external_id' | 'title_year' | 'fuzzy';
}

export interface ImportConflict {
  existingLog: LogEntry;
  incomingRow: ImportRow;
  field: 'rating' | 'status' | 'date' | 'progress';
  existingValue: unknown;
  incomingValue: unknown;
}

export interface ImportDuplicate {
  rows: ImportRow[];
  reason: 'same_work' | 'same_unit';
}

export interface ImportResult {
  imported: number;
  skipped: number;
  merged: number;
  errors: string[];
  undoToken: string;
}
