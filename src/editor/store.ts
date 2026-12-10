/** Designs are kept in the browser's IndexedDB: no account, no server. */
export interface PageJson {
  objects: Record<string, unknown>[];
}

export interface SavedDesign {
  id: string;
  name: string;
  w: number;
  h: number;
  pages: { id: string; json: PageJson }[];
  /** Uploaded images, keyed by asset id, stored once however often they are used. */
  assets: Record<string, string>;
  uploads: string[];
  thumb: string;
  updatedAt: number;
}

export type DesignMeta = Pick<SavedDesign, 'id' | 'name' | 'w' | 'h' | 'thumb' | 'updatedAt'> & { pages: number };

const DB = 'khayalume';
const STORE = 'designs';
const LAST = 'khayalume.last';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = run(t.objectStore(STORE));
        t.oncomplete = () => {
          db.close();
          resolve(req.result);
        };
        t.onerror = t.onabort = () => {
          db.close();
          reject(t.error ?? req.error);
        };
      }),
  );
}

export async function putDesign(d: SavedDesign): Promise<boolean> {
  try {
    await tx('readwrite', (s) => s.put(d));
    localStorage.setItem(LAST, d.id);
    return true;
  } catch {
    return false;
  }
}

export async function getDesign(id: string): Promise<SavedDesign | null> {
  try {
    return (await tx<SavedDesign | undefined>('readonly', (s) => s.get(id))) ?? null;
  } catch {
    return null;
  }
}

export async function listDesigns(): Promise<DesignMeta[]> {
  try {
    const all = await tx<SavedDesign[]>('readonly', (s) => s.getAll());
    return all
      .map(({ id, name, w, h, thumb, updatedAt, pages }) => ({ id, name, w, h, thumb, updatedAt, pages: pages.length }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export async function deleteDesign(id: string): Promise<void> {
  try {
    await tx('readwrite', (s) => s.delete(id));
    if (localStorage.getItem(LAST) === id) localStorage.removeItem(LAST);
  } catch {
    /* nothing to delete */
  }
}

export function lastDesignId(): string | null {
  try {
    return localStorage.getItem(LAST);
  } catch {
    return null;
  }
}
