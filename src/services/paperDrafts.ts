// Lưu bài đang làm trên máy để khôi phục khi mở lại ứng dụng.
const DB_NAME = "toan-thcs-paper-drafts";
const STORE = "drafts";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Không hỗ trợ lưu bản nháp."));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let queue: Promise<unknown> = Promise.resolve();

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const task = queue.catch(() => {}).then(async () => {
    const db = await openDb();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req.result as T);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  });
  queue = task;
  return task;
}

export function loadPaperDraft<T>(userId: string): Promise<T | undefined> {
  return run<T | undefined>("readonly", (s) => s.get(userId));
}

export function savePaperDraft<T>(userId: string, value: T | null): Promise<unknown> {
  return run("readwrite", (s) => value === null ? s.delete(userId) : s.put(value, userId));
}
