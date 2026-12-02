import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  AtomicUnit,
  Container,
  MediaWork,
  Franchise,
  LogEntry,
  UserLibraryEntry,
  RatingRollup,
  EventList,
  ContainerUnitLink,
  WorkCreator,
  Creator,
  MediumType,
  QueueItem,
  QueueSection,
} from "@/types/core";

const STORAGE_KEYS = {
  atomicUnits: "shelfie_atomic_units",
  containers: "shelfie_containers",
  mediaWorks: "shelfie_media_works",
  franchises: "shelfie_franchises",
  logEntries: "shelfie_log_entries",
  userLibrary: "shelfie_user_library",
  ratingRollups: "shelfie_rating_rollups",
  eventLists: "shelfie_event_lists",
  containerUnitLinks: "shelfie_container_unit_links",
  workCreators: "shelfie_work_creators",
  creators: "shelfie_creators",
  queueState: "shelfie_queue_state",
} as const;

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

async function getItem<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function setItem<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// ─────────────────────────────────────────────────────────────────
// ATOMIC UNITS
// ─────────────────────────────────────────────────────────────────

export async function getAtomicUnits(): Promise<AtomicUnit[]> {
  return getItem<AtomicUnit[]>(STORAGE_KEYS.atomicUnits, []);
}

export async function getAtomicUnit(id: string): Promise<AtomicUnit | null> {
  const units = await getAtomicUnits();
  return units.find((u) => u.id === id) ?? null;
}

export async function getAtomicUnitsByWork(workId: string): Promise<AtomicUnit[]> {
  const units = await getAtomicUnits();
  return units.filter((u) => u.workId === workId).sort((a, b) => a.ordinal - b.ordinal);
}

export async function createAtomicUnit(
  unit: Omit<AtomicUnit, "id" | "createdAt" | "updatedAt">
): Promise<AtomicUnit> {
  const now = Date.now();
  const newUnit: AtomicUnit = { ...unit, id: generateId(), createdAt: now, updatedAt: now };
  const units = await getAtomicUnits();
  units.push(newUnit);
  await setItem(STORAGE_KEYS.atomicUnits, units);
  return newUnit;
}

export async function upsertAtomicUnits(units: AtomicUnit[]): Promise<void> {
  const existing = await getAtomicUnits();
  const map = new Map(existing.map((u) => [u.id, u]));
  units.forEach((u) => map.set(u.id, { ...u, updatedAt: Date.now() }));
  await setItem(STORAGE_KEYS.atomicUnits, Array.from(map.values()));
}

// ─────────────────────────────────────────────────────────────────
// CONTAINERS
// ─────────────────────────────────────────────────────────────────

export async function getContainers(): Promise<Container[]> {
  return getItem<Container[]>(STORAGE_KEYS.containers, []);
}

export async function getContainer(id: string): Promise<Container | null> {
  const containers = await getContainers();
  return containers.find((c) => c.id === id) ?? null;
}

export async function getContainersByWork(workId: string): Promise<Container[]> {
  const containers = await getContainers();
  return containers.filter((c) => c.workId === workId).sort((a, b) => a.ordinal - b.ordinal);
}

export async function createContainer(
  container: Omit<Container, "id" | "createdAt" | "updatedAt">
): Promise<Container> {
  const now = Date.now();
  const newContainer: Container = { ...container, id: generateId(), createdAt: now, updatedAt: now };
  const containers = await getContainers();
  containers.push(newContainer);
  await setItem(STORAGE_KEYS.containers, containers);
  return newContainer;
}

// ─────────────────────────────────────────────────────────────────
// MEDIA WORKS
// ─────────────────────────────────────────────────────────────────

export async function getMediaWorks(): Promise<MediaWork[]> {
  return getItem<MediaWork[]>(STORAGE_KEYS.mediaWorks, []);
}

export async function getMediaWork(id: string): Promise<MediaWork | null> {
  const works = await getMediaWorks();
  return works.find((w) => w.id === id) ?? null;
}

export async function getMediaWorksByMedium(medium: MediumType): Promise<MediaWork[]> {
  const works = await getMediaWorks();
  return works.filter((w) => w.medium === medium);
}

export async function searchMediaWorks(query: string, medium?: MediumType): Promise<MediaWork[]> {
  const works = await getMediaWorks();
  const lowerQuery = query.toLowerCase();
  return works.filter((w) => {
    if (medium && w.medium !== medium) return false;
    return w.title.toLowerCase().includes(lowerQuery) || w.subtitle?.toLowerCase().includes(lowerQuery);
  });
}

export async function createMediaWork(
  work: Omit<MediaWork, "id" | "createdAt" | "updatedAt">
): Promise<MediaWork> {
  const now = Date.now();
  const newWork: MediaWork = { ...work, id: generateId(), createdAt: now, updatedAt: now };
  const works = await getMediaWorks();
  works.push(newWork);
  await setItem(STORAGE_KEYS.mediaWorks, works);
  return newWork;
}

// ─────────────────────────────────────────────────────────────────
// FRANCHISES
// ─────────────────────────────────────────────────────────────────

export async function getFranchises(): Promise<Franchise[]> {
  return getItem<Franchise[]>(STORAGE_KEYS.franchises, []);
}

export async function createFranchise(
  franchise: Omit<Franchise, "id" | "createdAt" | "updatedAt">
): Promise<Franchise> {
  const now = Date.now();
  const newFranchise: Franchise = { ...franchise, id: generateId(), createdAt: now, updatedAt: now };
  const franchises = await getFranchises();
  franchises.push(newFranchise);
  await setItem(STORAGE_KEYS.franchises, franchises);
  return newFranchise;
}

// ─────────────────────────────────────────────────────────────────
// LOG ENTRIES (User progress)
// ─────────────────────────────────────────────────────────────────

export async function getLogEntries(userId: string = "local"): Promise<LogEntry[]> {
  const entries = await getItem<LogEntry[]>(STORAGE_KEYS.logEntries, []);
  return entries.filter((e) => e.userId === userId);
}

export async function getLogEntry(userId: string, atomicUnitId: string): Promise<LogEntry | null> {
  const entries = await getLogEntries(userId);
  return entries.find((e) => e.atomicUnitId === atomicUnitId) ?? null;
}

export async function createOrUpdateLogEntry(
  userId: string,
  entry: Omit<LogEntry, "id" | "createdAt" | "updatedAt" | "userId"> & { id?: string }
): Promise<LogEntry> {
  const now = Date.now();
  const entries = await getItem<LogEntry[]>(STORAGE_KEYS.logEntries, []);
  const existingIndex = entries.findIndex((e) => e.id === entry.id);

  let newEntry: LogEntry;
  if (existingIndex >= 0 && entry.id) {
    newEntry = { ...entries[existingIndex], ...entry, userId, updatedAt: now };
    entries[existingIndex] = newEntry;
  } else {
    newEntry = { ...entry, userId, id: entry.id ?? generateId(), createdAt: now, updatedAt: now } as LogEntry;
    entries.push(newEntry);
  }

  await setItem(STORAGE_KEYS.logEntries, entries);
  await recomputeQueue(userId);
  await recomputeRatingRollups(userId, newEntry.atomicUnitId);
  return newEntry;
}

export async function completeAtomicUnit(
  userId: string,
  atomicUnitId: string,
  rating?: number,
  note?: string,
  sourceContainerId?: string
): Promise<LogEntry> {
  const existing = await getLogEntry(userId, atomicUnitId);
  return createOrUpdateLogEntry(userId, {
    id: existing?.id,
    atomicUnitId,
    status: "completed",
    progress: 1,
    rating,
    completedAt: Date.now(),
    startedAt: existing?.startedAt ?? Date.now(),
    sourceContainerId,
    note,
    revisitCount: (existing?.revisitCount ?? 0) + 1,
    previousCompletions: existing
      ? [...(existing.previousCompletions ?? []), existing.completedAt ?? Date.now()]
      : [],
  });
}

// ─────────────────────────────────────────────────────────────────
// USER LIBRARY (Ownership)
// ─────────────────────────────────────────────────────────────────

export async function getUserLibrary(userId: string = "local"): Promise<UserLibraryEntry[]> {
  const entries = await getItem<UserLibraryEntry[]>(STORAGE_KEYS.userLibrary, []);
  return entries.filter((e) => e.userId === userId);
}

export async function addToLibrary(
  entry: Omit<UserLibraryEntry, "id" | "createdAt">
): Promise<UserLibraryEntry> {
  const now = Date.now();
  const newEntry: UserLibraryEntry = { ...entry, id: generateId(), createdAt: now };
  const library = await getItem<UserLibraryEntry[]>(STORAGE_KEYS.userLibrary, []);
  library.push(newEntry);
  await setItem(STORAGE_KEYS.userLibrary, library);
  return newEntry;
}

// ─────────────────────────────────────────────────────────────────
// RATING ROLLUPS
// ─────────────────────────────────────────────────────────────────

async function recomputeRatingRollups(userId: string, atomicUnitId: string): Promise<void> {
  const unit = await getAtomicUnit(atomicUnitId);
  if (!unit) return;

  const containers = await getContainersByWork(unit.workId);
  const logEntries = await getLogEntries(userId);

  for (const container of containers) {
    const links = await getContainerUnitLinks(container.id);
    const unitIds = links.map((l) => l.atomicUnitId);
    const ratedEntries = logEntries.filter((e) => unitIds.includes(e.atomicUnitId) && e.rating !== undefined);

    if (ratedEntries.length > 0) {
      const avg = ratedEntries.reduce((sum, e) => sum + (e.rating ?? 0), 0) / ratedEntries.length;
      await upsertRatingRollup({
        userId,
        type: "container",
        refId: container.id,
        calculatedAverage: Math.round(avg * 2) / 2, // round to 0.5
        calculatedCount: ratedEntries.length,
        useCalculated: true,
      });
    }
  }
}

export async function getRatingRollups(userId: string = "local"): Promise<RatingRollup[]> {
  return getItem<RatingRollup[]>(STORAGE_KEYS.ratingRollups, []);
}

export async function upsertRatingRollup(
  rollup: Omit<RatingRollup, "id" | "updatedAt"> & { id?: string }
): Promise<RatingRollup> {
  const now = Date.now();
  const rollups = await getItem<RatingRollup[]>(STORAGE_KEYS.ratingRollups, []);
  const existingIndex = rollups.findIndex((r) => r.id === rollup.id);

  let newRollup: RatingRollup;
  if (existingIndex >= 0 && rollup.id) {
    newRollup = { ...rollups[existingIndex], ...rollup, updatedAt: now };
    rollups[existingIndex] = newRollup;
  } else {
    newRollup = { ...rollup, id: rollup.id ?? generateId(), updatedAt: now } as RatingRollup;
    rollups.push(newRollup);
  }

  await setItem(STORAGE_KEYS.ratingRollups, rollups);
  return newRollup;
}

// ─────────────────────────────────────────────────────────────────
// CONTAINER ↔ ATOMIC UNIT LINKS
// ─────────────────────────────────────────────────────────────────

export async function getContainerUnitLinks(containerId: string): Promise<ContainerUnitLink[]> {
  const links = await getItem<ContainerUnitLink[]>(STORAGE_KEYS.containerUnitLinks, []);
  return links.filter((l) => l.containerId === containerId).sort((a, b) => a.ordinalInContainer - b.ordinalInContainer);
}

export async function linkAtomicUnitToContainer(
  containerId: string,
  atomicUnitId: string,
  ordinalInContainer: number
): Promise<ContainerUnitLink> {
  const link: ContainerUnitLink = { containerId, atomicUnitId, ordinalInContainer };
  const links = await getItem<ContainerUnitLink[]>(STORAGE_KEYS.containerUnitLinks, []);
  links.push(link);
  await setItem(STORAGE_KEYS.containerUnitLinks, links);
  return link;
}

export async function bulkLinkUnitsToContainer(
  containerId: string,
  atomicUnitIds: string[]
): Promise<void> {
  const links = await getItem<ContainerUnitLink[]>(STORAGE_KEYS.containerUnitLinks, []);
  const newLinks = atomicUnitIds.map((unitId, index) => ({
    containerId,
    atomicUnitId: unitId,
    ordinalInContainer: index + 1,
  }));
  links.push(...newLinks);
  await setItem(STORAGE_KEYS.containerUnitLinks, links);
}

// ─────────────────────────────────────────────────────────────────
// CREATORS
// ─────────────────────────────────────────────────────────────────

export async function getCreators(): Promise<Creator[]> {
  return getItem<Creator[]>(STORAGE_KEYS.creators, []);
}

export async function createCreator(creator: Omit<Creator, "id">): Promise<Creator> {
  const newCreator: Creator = { ...creator, id: generateId() };
  const creators = await getCreators();
  creators.push(newCreator);
  await setItem(STORAGE_KEYS.creators, creators);
  return newCreator;
}

export async function linkWorkCreator(link: WorkCreator): Promise<void> {
  const links = await getItem<WorkCreator[]>(STORAGE_KEYS.workCreators, []);
  links.push(link);
  await setItem(STORAGE_KEYS.workCreators, links);
}

// ─────────────────────────────────────────────────────────────────
// EVENT LISTS
// ─────────────────────────────────────────────────────────────────

export async function getEventLists(): Promise<EventList[]> {
  return getItem<EventList[]>(STORAGE_KEYS.eventLists, []);
}

export async function createEventList(
  list: Omit<EventList, "id" | "createdAt" | "updatedAt">
): Promise<EventList> {
  const now = Date.now();
  const newList: EventList = { ...list, id: generateId(), createdAt: now, updatedAt: now };
  const lists = await getEventLists();
  lists.push(newList);
  await setItem(STORAGE_KEYS.eventLists, lists);
  return newList;
}

// ─────────────────────────────────────────────────────────────────
// QUEUE COMPUTATION
// ─────────────────────────────────────────────────────────────────

async function recomputeQueue(userId: string = "local"): Promise<void> {
  const logEntries = await getLogEntries(userId);
  const logMap = new Map(logEntries.map((e) => [e.atomicUnitId, e]));
  const works = await getMediaWorks();
  const containers = await getContainers();
  const units = await getAtomicUnits();

  // Build queue items for all units that are in_progress or unstarted but have a log entry
  const queueItems: QueueItem[] = [];

  for (const unit of units) {
    const log = logMap.get(unit.id);
    if (!log) continue; // Only show tracked items

    const work = works.find((w) => w.id === unit.workId);
    if (!work) continue;

    const container = unit.containerId ? containers.find((c) => c.id === unit.containerId) : undefined;
    const containerLinks = container ? await getContainerUnitLinks(container.id) : [];
    const containerTotal = containerLinks.length || (container?.metadata?.totalUnits ?? 0);
    const containerCompleted = containerLinks.filter((l) => logMap.get(l.atomicUnitId)?.status === "completed").length;
    const containerProgress = containerTotal > 0 ? containerCompleted / containerTotal : 0;

    const workUnits = units.filter((u) => u.workId === unit.workId);
    const workCompleted = workUnits.filter((u) => logMap.get(u.id)?.status === "completed").length;
    const workProgress = workUnits.length > 0 ? workCompleted / workUnits.length : 0;

    queueItems.push({
      atomicUnitId: unit.id,
      workId: unit.workId,
      containerId: unit.containerId,
      medium: unit.medium,
      workTitle: work.title,
      workCoverUrl: work.metadata.coverUrl,
      containerTitle: container?.title,
      unitTitle: unit.title,
      unitSubtitle: unit.subtitle,
      unitOrdinal: unit.ordinal,
      totalInContainer: containerTotal,
      status: log?.status ?? "unstarted",
      progress: log?.progress,
      completesContainer: false, // computed below
      completesWork: false,
      containerProgress,
      workProgress,
      sortKey: unit.ordinal,
      addedAt: log?.createdAt ?? Date.now(),
      lastActivityAt: log?.updatedAt ?? Date.now(),
    });
  }

  // Mark completesContainer/completesWork
  for (const item of queueItems) {
    if (item.status !== "completed") {
      const containerLinks = item.containerId ? await getContainerUnitLinks(item.containerId) : [];
      const isLastInContainer = containerLinks.length > 0 && item.unitOrdinal === containerLinks.length;
      const workUnits = units.filter((u) => u.workId === item.workId);
      const isLastInWork = item.unitOrdinal === workUnits.length;

      item.completesContainer = isLastInContainer;
      item.completesWork = isLastInWork;
    }
  }

  // Sort by sortKey
  queueItems.sort((a, b) => a.sortKey - b.sortKey);

  const sections: Record<QueueSection, QueueItem[]> = {
    active: [],
    up_next: [],
    collecting_dust: [],
    completed_recently: [],
  };

  for (const item of queueItems) {
    const section = getSectionForItem(item);
    sections[section].push(item);
  }

  await setItem(STORAGE_KEYS.queueState, { sections, lastRefreshed: Date.now() });
}

function getSectionForItem(item: QueueItem): QueueSection {
  if (item.status === "completed" && item.lastActivityAt > Date.now() - 604800000) {
    return "completed_recently";
  }
  if (item.status === "on_hold" || item.status === "dropped" || item.lastActivityAt < Date.now() - 2592000000) {
    return "collecting_dust";
  }
  if (item.status === "in_progress" || item.status === "unstarted") {
    return item.sortKey <= 3 ? "active" : "up_next";
  }
  return "up_next";
}

export async function getQueueState(): Promise<{ sections: Record<QueueSection, QueueItem[]>; lastRefreshed: number }> {
  return getItem<{ sections: Record<QueueSection, QueueItem[]>; lastRefreshed: number }>(STORAGE_KEYS.queueState, {
    sections: { active: [], up_next: [], collecting_dust: [], completed_recently: [] },
    lastRefreshed: 0,
  });
}

// ─────────────────────────────────────────────────────────────────
// SEED DATA (Demo content)
// ─────────────────────────────────────────────────────────────────

export async function seedDemoData(): Promise<void> {
  const existingWorks = await getMediaWorks();
  if (existingWorks.length > 0) return; // Already seeded

  // Create MediaWorks
  const spiderMan = await createMediaWork({
    medium: "comic",
    title: "The Amazing Spider-Man",
    subtitle: "(2025)",
    externalIds: { comicvine: "4050-123456" },
    metadata: {
      description: "Peter Parker faces new challenges in the modern era.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=ASM+2025",
      genres: ["Superhero", "Action"],
      subgenres: ["Marvel"],
      writerIds: [],
      artistIds: [],
      publisher: "Marvel Comics",
      imprint: "Marvel",
      authorIds: [],
      mangakaIds: [],
      developerIds: [],
      publisherIds: [],
      platforms: [],
    },
    status: "ongoing",
  });

  const darkKnight = await createMediaWork({
    medium: "movie",
    title: "The Dark Knight Trilogy",
    externalIds: { tmdb: "trilogy-123" },
    metadata: {
      description: "Christopher Nolan\'s Batman trilogy.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=DK+Trilogy",
      genres: ["Superhero", "Crime", "Thriller"],
      subgenres: ["DC"],
      runtime: 476,
      releaseDate: 1343865600000,
      authorIds: [],
      writerIds: [],
      artistIds: [],
      mangakaIds: [],
      developerIds: [],
      publisherIds: [],
      platforms: [],
      publisher: "Warner Bros",
      totalVolumes: 0,
      imprint: "",
      magazine: "",
      demographic: "shonen",
      totalSeasons: 0,
      totalEpisodes: 0,
      network: "",
    },
    status: "completed",
  });

  const onePiece = await createMediaWork({
    medium: "anime",
    title: "One Piece",
    externalIds: { anilist: "21", mal: "21" },
    metadata: {
      description: "Monkey D. Luffy and his crew search for the ultimate treasure.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=One+Piece",
      genres: ["Adventure", "Fantasy", "Shonen"],
      subgenres: [],
      totalSeasons: 20,
      totalEpisodes: 1100,
      network: "Fuji TV",
      authorIds: [],
      writerIds: [],
      artistIds: [],
      mangakaIds: [],
      developerIds: [],
      publisherIds: [],
      platforms: [],
      publisher: "Toei Animation",
      totalVolumes: 0,
      imprint: "",
      magazine: "",
      demographic: "shonen",
      runtime: 0,
      releaseDate: 0,
    },
    status: "ongoing",
  });

  const cyberpunk = await createMediaWork({
    medium: "anime",
    title: "Cyberpunk: Edgerunners",
    externalIds: { anilist: "148578", mal: "148578" },
    metadata: {
      description: "A street kid tries to survive in a technology-obsessed city.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=Edgerunners",
      genres: ["Sci-Fi", "Action", "Cyberpunk"],
      subgenres: [],
      totalSeasons: 1,
      totalEpisodes: 10,
      network: "Netflix",
      authorIds: [],
      writerIds: [],
      artistIds: [],
      mangakaIds: [],
      developerIds: [],
      publisherIds: [],
      platforms: [],
      publisher: "Studio Trigger",
      totalVolumes: 0,
      imprint: "",
      magazine: "",
      demographic: "shonen",
      runtime: 0,
      releaseDate: 0,
    },
    status: "completed",
  });

  const naruto = await createMediaWork({
    medium: "anime",
    title: "Naruto Shippuden",
    externalIds: { anilist: "1735", mal: "1735" },
    metadata: {
      description: "Naruto Uzumaki continues his journey to become Hokage.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=Naruto",
      genres: ["Action", "Adventure", "Fantasy"],
      subgenres: ["Shonen"],
      totalSeasons: 21,
      totalEpisodes: 500,
      network: "TV Tokyo",
      authorIds: [],
      writerIds: [],
      artistIds: [],
      mangakaIds: [],
      developerIds: [],
      publisherIds: [],
      platforms: [],
      publisher: "Studio Pierrot",
      totalVolumes: 0,
      imprint: "",
      magazine: "",
      demographic: "shonen",
      runtime: 0,
      releaseDate: 0,
    },
    status: "completed",
  });

  // Create containers
  const asmVol1 = await createContainer({
    type: "trade_paperback",
    workId: spiderMan.id,
    title: "Vol. 1: Whatever Happened to Peter Parker?",
    ordinal: 1,
    metadata: {
      totalUnits: 6,
      volumeNumber: 1,
      issueRange: [1, 6],
      format: "tpb",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=ASM+Vol+1",
    },
  });

  const dkTrilogy = await createContainer({
    type: "film_series",
    workId: darkKnight.id,
    title: "The Dark Knight Trilogy",
    ordinal: 1,
    metadata: {
      totalUnits: 3,
      description: "Batman Begins, The Dark Knight, The Dark Knight Rises",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=DK+Trilogy",
    },
  });

  const wanoArc = await createContainer({
    type: "story_arc",
    workId: onePiece.id,
    title: "Wano Country Arc",
    ordinal: 1,
    metadata: {
      totalUnits: 150,
      description: "The Straw Hats liberate Wano from Kaido.",
      coverUrl: "https://via.placeholder.com/150x225/1a1a2e/ffffff?text=Wano+Arc",
    },
  });

  const edgerunnersS1 = await createContainer({
    type: "season",
    workId: cyberpunk.id,
    title: "Season 1",
    ordinal: 1,
    metadata: {
      totalUnits: 10,
      seasonNumber: 1,
      episodeCount: 10,
    },
  });

  const narutoS10 = await createContainer({
    type: "season",
    workId: naruto.id,
    title: "Season 10",
    ordinal: 10,
    metadata: {
      totalUnits: 21,
      seasonNumber: 10,
      episodeCount: 21,
    },
  });

  // Create atomic units for Spider-Man Vol 1 (issues 1-6)
  const asmIssues = await Promise.all(
    Array.from({ length: 6 }, (_, i) =>
      createAtomicUnit({
        medium: "comic",
        workId: spiderMan.id,
        containerId: asmVol1.id,
        ordinal: i + 1,
        title: `Issue #${i + 1}`,
        subtitle: i === 0 ? "Parker Luck Begins" : i === 5 ? "The Parker Luck" : `Chapter ${i + 1}`,
        metadata: { issueNumber: i + 1, volumeNumber: 1 },
      })
    )
  );

  // Link issues to TPB
  await bulkLinkUnitsToContainer(asmVol1.id, asmIssues.map((u) => u.id));

  // Create atomic units for Dark Knight Trilogy (3 movies)
  const dkMovies = await Promise.all(
    ["Batman Begins", "The Dark Knight", "The Dark Knight Rises"].map((title, i) =>
      createAtomicUnit({
        medium: "movie",
        workId: darkKnight.id,
        containerId: dkTrilogy.id,
        ordinal: i + 1,
        title,
        subtitle: `Part ${i + 1} of 3`,
        metadata: { runtime: [140, 152, 165][i] },
      })
    )
  );
  await bulkLinkUnitsToContainer(dkTrilogy.id, dkMovies.map((u) => u.id));

  // Create atomic units for One Piece Wano (episodes ~1071-1120, mock 150)
  const onePieceEpisodes = await Promise.all(
    Array.from({ length: 150 }, (_, i) =>
      createAtomicUnit({
        medium: "anime",
        workId: onePiece.id,
        containerId: wanoArc.id,
        ordinal: i + 1,
        title: `Episode ${1070 + i}`,
        subtitle: i === 0 ? "Wano Begins" : i === 149 ? "Dawn of Wano" : `Chapter ${i + 1}`,
        metadata: { episodeNumber: 1070 + i, seasonNumber: 20 },
      })
    )
  );
  await bulkLinkUnitsToContainer(wanoArc.id, onePieceEpisodes.map((u) => u.id));

  // Create atomic units for Edgerunners
  const edgerunnersEpisodes = await Promise.all(
    [
      "Let You Down",
      "Like a Boy",
      "Smooth Criminal",
      "Lucky You",
      "All Eyez On Me",
      "Girl on Fire",
      "Stronger",
      "Stay",
      "Humanity",
      "My Moon My Man",
    ].map((subtitle, i) =>
      createAtomicUnit({
        medium: "anime",
        workId: cyberpunk.id,
        containerId: edgerunnersS1.id,
        ordinal: i + 1,
        title: `Episode ${i + 1}`,
        subtitle,
        metadata: { episodeNumber: i + 1, seasonNumber: 1 },
      })
    )
  );
  await bulkLinkUnitsToContainer(edgerunnersS1.id, edgerunnersEpisodes.map((u) => u.id));

  // Create atomic units for Naruto Shippuden Season 10
  const narutoEpisodes = await Promise.all(
    Array.from({ length: 21 }, (_, i) =>
      createAtomicUnit({
        medium: "anime",
        workId: naruto.id,
        containerId: narutoS10.id,
        ordinal: i + 1,
        title: `Episode ${180 + i}`,
        subtitle: i === 0 ? "Naruto's Plea" : `Chapter ${i + 1}`,
        metadata: { episodeNumber: 180 + i, seasonNumber: 10 },
      })
    )
  );
  await bulkLinkUnitsToContainer(narutoS10.id, narutoEpisodes.map((u) => u.id));

  // Create initial log entries (simulate user progress)
  await createOrUpdateLogEntry("local", {
    atomicUnitId: asmIssues[5].id, // Issue #6
    status: "in_progress",
    progress: 0.5,
    startedAt: Date.now() - 86400000,
    revisitCount: 0,
  });

  await createOrUpdateLogEntry("local", {
    atomicUnitId: dkMovies[0].id,
    status: "completed",
    completedAt: Date.now() - 172800000,
    rating: 4.5,
    revisitCount: 1,
  });
  await createOrUpdateLogEntry("local", {
    atomicUnitId: dkMovies[1].id,
    status: "completed",
    completedAt: Date.now() - 86400000,
    rating: 5.0,
    revisitCount: 1,
  });

  await createOrUpdateLogEntry("local", {
    atomicUnitId: onePieceEpisodes[141].id, // Ep 1071
    status: "in_progress",
    progress: 0.3,
    startedAt: Date.now() - 259200000,
    revisitCount: 0,
  });

  await createOrUpdateLogEntry("local", {
    atomicUnitId: edgerunnersEpisodes[9].id, // Ep 10
    status: "completed",
    completedAt: Date.now() - 432000000,
    rating: 4.5,
    revisitCount: 1,
  });

  await createOrUpdateLogEntry("local", {
    atomicUnitId: narutoEpisodes[19].id, // Ep 200
    status: "on_hold",
    startedAt: Date.now() - 15552000000,
    revisitCount: 0,
  });

  // Add to library
  await addToLibrary({ userId: "local", type: "container", refId: asmVol1.id, format: "physical", edition: "TPB" });
  await addToLibrary({ userId: "local", type: "container", refId: dkTrilogy.id, format: "physical", edition: "4K Steelbook" });
  await addToLibrary({ userId: "local", type: "work", refId: onePiece.id, format: "subscription" });
  await addToLibrary({ userId: "local", type: "work", refId: cyberpunk.id, format: "subscription" });

  // Recompute queue
  await recomputeQueue("local");
}
