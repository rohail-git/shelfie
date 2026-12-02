import { useEffect, useState, useCallback, useRef } from "react";
import {
  MediaWork,
  AtomicUnit,
  Container,
  LogEntry,
  QueueState,
  UserLibraryEntry,
} from "@/types/core";
import * as DataService from "@/services/data";

export function useQueue() {
  const [queueState, setQueueState] = useState<QueueState>({
    sections: { active: [], up_next: [], collecting_dust: [], completed_recently: [] },
    lastRefreshed: 0,
  });
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!mountedRef.current) return;
    const state = await DataService.getQueueState();
    if (mountedRef.current) {
      setQueueState(state);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    refresh();
    return () => { mountedRef.current = false; };
  }, [refresh]);

  return { queueState, loading, refresh };
}

export function useMediaWorks() {
  const [works, setWorks] = useState<MediaWork[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!mountedRef.current) return;
    const data = await DataService.getMediaWorks();
    if (mountedRef.current) {
      setWorks(data);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    refresh();
    return () => { mountedRef.current = false; };
  }, [refresh]);

  return { works, loading, refresh };
}

export function useMediaWork(id: string) {
  const [work, setWork] = useState<MediaWork | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    DataService.getMediaWork(id).then((w) => {
      if (mountedRef.current) {
        setWork(w);
        setLoading(false);
      }
    });
    return () => { mountedRef.current = false; };
  }, [id]);

  return { work, loading };
}

export function useAtomicUnitsByWork(workId: string) {
  const [units, setUnits] = useState<AtomicUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    DataService.getAtomicUnitsByWork(workId).then((u) => {
      if (mountedRef.current) {
        setUnits(u);
        setLoading(false);
      }
    });
    return () => { mountedRef.current = false; };
  }, [workId]);

  return { units, loading };
}

export function useContainersByWork(workId: string) {
  const [containers, setContainers] = useState<Container[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    DataService.getContainersByWork(workId).then((c) => {
      if (mountedRef.current) {
        setContainers(c);
        setLoading(false);
      }
    });
    return () => { mountedRef.current = false; };
  }, [workId]);

  return { containers, loading };
}

export function useLogEntry(atomicUnitId: string, userId: string = "local") {
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    DataService.getLogEntry(userId, atomicUnitId).then((e) => {
      if (mountedRef.current) {
        setEntry(e);
        setLoading(false);
      }
    });
    return () => { mountedRef.current = false; };
  }, [atomicUnitId, userId]);

  return { entry, loading };
}

export function useCompleteUnit(userId: string = "local") {
  const complete = useCallback(
    async (atomicUnitId: string, rating?: number, note?: string, sourceContainerId?: string) => {
      await DataService.completeAtomicUnit(userId, atomicUnitId, rating, note, sourceContainerId);
    },
    [userId]
  );
  return { complete };
}

export function useUserLibrary(userId: string = "local") {
  const [entries, setEntries] = useState<UserLibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    if (!mountedRef.current) return;
    const data = await DataService.getUserLibrary(userId);
    if (mountedRef.current) {
      setEntries(data);
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    mountedRef.current = true;
    refresh();
    return () => { mountedRef.current = false; };
  }, [refresh]);

  return { entries, loading, refresh };
}
