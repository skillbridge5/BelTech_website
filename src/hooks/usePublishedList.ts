import { useCallback, useEffect, useRef, useState } from "react";

function identityKeys(item: unknown, idOnly: boolean): string[] {
  if (!item || typeof item !== "object") return [];
  const row = item as Record<string, unknown>;
  if (idOnly) {
    return [row._id, row.id]
      .map((value) => String(value ?? "").trim().toLowerCase())
      .filter(Boolean);
  }
  return [row._id, row.id, row.title, row.name, row.link]
    .map((value) => String(value ?? "").trim().toLowerCase())
    .filter(Boolean);
}

function sameItem(a: unknown, b: unknown, idOnly: boolean) {
  const left = identityKeys(a, idOnly);
  const right = identityKeys(b, idOnly);
  return left.some((key) => right.includes(key));
}

/** Keep saved rows and built-in rows together without reordering visible cards. */
function mergePublished<T>(remote: T[], local: T[], current: T[], idOnly: boolean): T[] {
  const remoteList = Array.isArray(remote) ? remote : [];
  const localList = Array.isArray(local) ? local : [];
  const currentList = Array.isArray(current) ? current : [];

  const ordered: T[] = [];
  const pushUnique = (item: T) => {
    if (!item || ordered.some((existing) => sameItem(existing, item, idOnly))) return;
    const remoteMatch = remoteList.find((candidate) => sameItem(candidate, item, idOnly));
    const localMatch = localList.find((candidate) => sameItem(candidate, item, idOnly));
    ordered.push((remoteMatch || localMatch || item) as T);
  };

  if (idOnly) {
    // Remote order wins, deleted items drop off
    for (const item of remoteList) pushUnique(item);
    // Add any local that aren't in remote
    for (const item of localList) pushUnique(item);
  } else {
    // Preserve what user already sees first, then fill any missing published/fallback items.
    for (const item of currentList) pushUnique(item);
    for (const item of remoteList) pushUnique(item);
    for (const item of localList) pushUnique(item);
  }

  return ordered;
}

function stableSignature(items: unknown[]) {
  return JSON.stringify(
    items.map((item) => {
      if (!item || typeof item !== "object") return item;
      const row = item as Record<string, unknown>;
      return {
        id: row._id ?? row.id ?? "",
        title: row.title ?? row.name ?? "",
        link: row.link ?? "",
        imageUrl: row.imageUrl ?? row.image_url ?? "",
        description: row.description ?? row.testimonial ?? "",
        detail: row.detail ?? "",
        date: row.date ?? "",
        priority: row.priority ?? 0,
      };
    })
  );
}

type UsePublishedListOptions = {
  cacheKey?: string;
  idOnly?: boolean;
  retries?: number;
};

/**
 * Shows the built-in list immediately, then adds anything the API returns.
 * A refresh never clears the cards that are already on screen.
 */
export function usePublishedList<T>(
  loader: () => Promise<T[]>,
  fallback: T[] = [],
  options?: UsePublishedListOptions
) {
  const cacheKey = options?.cacheKey;
  const idOnly = options?.idOnly ?? false;
  const maxRetries = options?.retries ?? 0;

  const getInitialItems = (): T[] => {
    if (cacheKey) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return fallback;
  };

  const [items, setItems] = useState<T[]>(getInitialItems);
  const [ready, setReady] = useState(fallback.length > 0 || (cacheKey && items.length > 0));
  const [failed, setFailed] = useState(false);
  const [retryTrigger, setRetryTrigger] = useState(0);

  const loaderRef = useRef(loader);
  const fallbackRef = useRef(fallback);
  const itemsRef = useRef(items);
  const requestId = useRef(0);

  loaderRef.current = loader;
  fallbackRef.current = fallback;
  itemsRef.current = items;

  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    let attempt = 0;
    let lastError: unknown = null;

    const tryLoad = async (): Promise<T[] | null> => {
      try {
        const data = await loaderRef.current();
        if (!Array.isArray(data)) throw new Error("Unexpected content response");
        return data;
      } catch (err) {
        lastError = err;
        return null;
      }
    };

    while (attempt <= maxRetries) {
      if (id !== requestId.current) return;
      const data = await tryLoad();
      if (data !== null) {
        // Success
        if (id !== requestId.current) return;

        // If idOnly and data is empty but items are shown, confirm once more
        if (idOnly && data.length === 0 && itemsRef.current.length > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          if (id !== requestId.current) return;
          const confirmed = await tryLoad();
          if (confirmed !== null && confirmed.length > 0) {
            // False alarm, use the confirmed data
            const next = mergePublished(confirmed, fallbackRef.current, itemsRef.current, idOnly);
            setItems(next);
            if (cacheKey) {
              try {
                localStorage.setItem(cacheKey, JSON.stringify(next));
              } catch {}
            }
            setReady(true);
            setFailed(false);
            return;
          }
        }

        const next = mergePublished(data, fallbackRef.current, itemsRef.current, idOnly);
        const resolved = next.length > 0 ? next : fallbackRef.current;
        if (stableSignature(resolved as unknown[]) !== stableSignature(itemsRef.current as unknown[])) {
          setItems(resolved);
          if (cacheKey && resolved.length > 0) {
            try {
              localStorage.setItem(cacheKey, JSON.stringify(resolved));
            } catch {}
          }
        }
        setReady(true);
        setFailed(false);
        return;
      }

      // Failed, retry with backoff
      attempt++;
      if (attempt <= maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 800 * Math.pow(2, attempt - 1)));
      }
    }

    // All retries exhausted
    if (id !== requestId.current) return;
    console.error("usePublishedList: all retries failed", lastError);
    // Keep existing content on transient errors to avoid flash-to-fallback.
    setItems((current) => (current.length > 0 ? current : fallbackRef.current));
    setReady(true);
    setFailed(itemsRef.current.length === 0 && fallbackRef.current.length === 0);
  }, [maxRetries, cacheKey, idOnly]);

  const retry = useCallback(() => {
    setRetryTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };

    void refresh();
    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      requestId.current += 1;
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh, retryTrigger]);

  return { items, ready, failed, retry };
}
