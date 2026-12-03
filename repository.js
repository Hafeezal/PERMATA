/* PERMATA - repository: satu antarmuka persistensi (M5)
 *
 * Kontrak:
 *   get(collection)            -> nilai collection (JSON) atau null
 *   set(collection, value)     -> tulis + notify subscriber collection tsb
 *   subscribe(collection, fn)  -> fn(value) tiap set; return unsubscribe
 *   blob.put(id, data)         -> simpan bytes; data: Blob|File|Uint8Array|
 *                                 {dataUrl} ; return Promise<id>
 *   blob.url(id)               -> Promise<objectURL> (cache internal)
 *   blob.remove(id)            -> Promise<void>
 *   blob.has(id)               -> Promise<boolean> (validasi orphan)
 *
 * Adapter `local` (default demo): collection -> localStorage
 * (`permata.repo.<name>`), blob -> IndexedDB 'permata-blobs' bila tersedia,
 * fallback Map in-memory bila tidak (Node/test, mode privat). Adapter
 * `remote` (API server) adalah slot untuk nanti — tidak diimplementasikan
 * pada prototype ini.
 *
 * Modul inti murni-ish: createRepository menerima storage & blobBackend
 * secara eksplisit agar bisa diuji di Node. Wiring browser di bagian
 * bawah file memasang P.repository.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PERMATA = root.PERMATA || {};
  root.PERMATA.repositoryApi = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const PREFIX = 'permata.repo.';

  /* ---------- blob backend: IndexedDB (browser) ---------- */
  function createIdbBackend(idb) {
    const DB = 'permata-blobs';
    const STORE = 'blobs';
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        const req = idb.open(DB, 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbp;
    }
    function tx(mode, fn) {
      return open().then(db => new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const out = fn(t.objectStore(STORE));
        t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }));
    }
    return {
      kind: 'indexeddb',
      put(id, blob) {
        return tx('readwrite', s => s.put(blob, id)).then(() => id);
      },
      get(id) {
        return tx('readonly', s => s.get(id));
      },
      remove(id) {
        return tx('readwrite', s => s.delete(id)).then(() => undefined);
      }
    };
  }

  /* ---------- blob backend: memori (Node/test, fallback) ---------- */
  function createMemoryBackend() {
    const map = new Map();
    return {
      kind: 'memory',
      put(id, blob) { map.set(id, blob); return Promise.resolve(id); },
      get(id) { return Promise.resolve(map.has(id) ? map.get(id) : undefined); },
      remove(id) { map.delete(id); return Promise.resolve(); }
    };
  }

  function toBlob(data) {
    if (typeof Blob !== 'undefined' && (data instanceof Blob)) return Promise.resolve(data);
    if (data && data.dataUrl && typeof data.dataUrl === 'string') {
      const m = /^data:([^;,]+)(;base64)?,(.*)$/.exec(data.dataUrl);
      if (m) {
        const bytes = m[2]
          ? Uint8Array.from(atob(m[3]), c => c.charCodeAt(0))
                   : new TextEncoder().encode(decodeURIComponent(m[3]));
        return Promise.resolve(new Blob([bytes], { type: m[1] || 'application/octet-stream' }));
      }
    }
    if (data && data.buffer) return Promise.resolve(new Blob([data]));
    if (typeof data === 'string') return Promise.resolve(new Blob([data]));
    return Promise.reject(new Error('blob.put: tipe data tidak didukung'));
  }

  function createRepository(deps) {
    const d = deps || {};
    const storage = d.storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    const listeners = {}; // collection -> [fn]
    const urlCache = new Map(); // blobId -> objectURL

    const blobBackend = d.blobBackend
      || (d.idb ? createIdbBackend(d.idb) : createMemoryBackend());

    function key(name) { return PREFIX + name; }

    function get(name) {
      if (!storage) return null;
      try {
        const raw = storage.getItem(key(name));
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function set(name, value) {
      if (!storage) return false;
      try {
        storage.setItem(key(name), JSON.stringify(value));
      } catch (e) {
        return false;
      }
      (listeners[name] || []).slice().forEach(fn => {
        try { fn(value); } catch (err) { /* listener gagal tidak menghentikan */ }
      });
      return true;
    }

    function subscribe(name, fn) {
      listeners[name] = listeners[name] || [];
      listeners[name].push(fn);
      return function () {
        const arr = listeners[name] || [];
        const i = arr.indexOf(fn);
        if (i >= 0) arr.splice(i, 1);
      };
    }

    const blob = {
      backend: blobBackend.kind,
      put(id, data) {
        return toBlob(data).then(b => blobBackend.put(id, b)).then(() => id);
      },
      async url(id) {
        if (urlCache.has(id)) return urlCache.get(id);
        const b = await blobBackend.get(id);
        if (!b) return null;
        const url = (typeof URL !== 'undefined' && URL.createObjectURL)
          ? URL.createObjectURL(b)
          : 'blob:memory/' + id;
        urlCache.set(id, url);
        return url;
      },
      async has(id) {
        const b = await blobBackend.get(id);
        return b !== undefined && b !== null;
      },
      async remove(id) {
        urlCache.delete(id);
        await blobBackend.remove(id);
      }
    };

    return { get, set, subscribe, blob, backend: blobBackend.kind };
  }

  /* ---------- Adapter `local` default ---------- */
  function createLocalAdapter() {
    const idb = (typeof indexedDB !== 'undefined') ? indexedDB : null;
    return createRepository({
      storage: (typeof localStorage !== 'undefined') ? localStorage : null,
      idb: idb
    });
  }

  return { createRepository, createLocalAdapter, createIdbBackend, createMemoryBackend, PREFIX };
});

/* Wiring browser: P.repository selalu tersedia (local adapter). */
(function () {
  if (typeof window === 'undefined') return;
  const P = window.PERMATA = window.PERMATA || {};
  if (!P.repository) {
    P.repository = P.repositoryApi.createLocalAdapter();
  }
})();
