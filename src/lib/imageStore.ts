import type { GeneratedImageItem } from "./types";

/**
 * Storage contract for generated gallery images backed by browser IndexedDB.
 * Completely local, fast, and does not require cloud permissions or setup.
 */
export interface GalleryRepository {
  listImages(): Promise<GeneratedImageItem[]>;
  saveImage(item: GeneratedImageItem): Promise<void>;
  deleteImage(id: string): Promise<void>;
  clearAll(): Promise<void>;
}

const DB_NAME = "nocturne_image_studio";
const DB_VERSION = 1;
const STORE_NAME = "generated_images";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not supported in this browser."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB database."));
  });
}

class IndexedDbGalleryRepository implements GalleryRepository {
  async listImages(): Promise<GeneratedImageItem[]> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = (request.result as GeneratedImageItem[]) ?? [];
        items.sort((a, b) => b.createdAt - a.createdAt);
        resolve(items);
      };
      request.onerror = () =>
        reject(request.error ?? new Error("Failed to read images from IndexedDB."));
      tx.oncomplete = () => db.close();
    });
  }

  async saveImage(item: GeneratedImageItem): Promise<void> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(item);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () =>
        reject(tx.error ?? new Error("Failed to save image to IndexedDB."));
    });
  }

  async deleteImage(id: string): Promise<void> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () =>
        reject(tx.error ?? new Error("Failed to delete image from IndexedDB."));
    });
  }

  async clearAll(): Promise<void> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.clear();

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () =>
        reject(tx.error ?? new Error("Failed to clear IndexedDB gallery."));
    });
  }
}

export const imageStore: GalleryRepository = new IndexedDbGalleryRepository();
