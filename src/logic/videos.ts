/** Vidéos de test, gardées sur le téléphone (IndexedDB), jamais envoyées ailleurs */
export interface VideoRec {
  id: string
  date: string
  seanceId: number
  blob: Blob
}

const DB = 'boxe-videos'
const STORE = 'videos'

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' })
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise((res, rej) => {
    const r = fn(db.transaction(STORE, mode).objectStore(STORE))
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

export const saveVideo = (v: VideoRec) => tx('readwrite', s => s.put(v))
export const deleteVideo = (id: string) => tx('readwrite', s => s.delete(id))
export const listVideos = async (): Promise<VideoRec[]> => {
  try {
    const all = await tx<VideoRec[]>('readonly', s => s.getAll())
    return all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id < b.id ? -1 : 1))
  } catch {
    return []
  }
}
