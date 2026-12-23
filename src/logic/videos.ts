/** Vidéos de test, gardées sur le téléphone (IndexedDB), jamais envoyées ailleurs */
export interface VideoRec {
  id: string
  date: string
  seanceId: number
  blob: Blob
  /** vidéo de départ, filmée avant d'apprendre : sert de référence */
  depart?: boolean
}

/** l'identifiant finit par l'heure d'enregistrement : il range les vidéos d'un même jour */
const at = (v: VideoRec) => parseInt(v.id.slice(-8), 36) || 0
export const byDate = (a: VideoRec, b: VideoRec) => (a.date < b.date ? -1 : a.date > b.date ? 1 : at(a) - at(b))

/** La vidéo de référence et celle du jour (`all` rangé du plus ancien au plus récent) */
export function comparePair(all: VideoRec[], date: string, seanceId: number): { ref?: VideoRec; current?: VideoRec } {
  const mine = all.filter(v => v.date === date && v.seanceId === seanceId)
  const ref = all.find(v => v.depart) ?? all.find(v => v.date < date) ?? (mine.length > 1 ? mine[0] : undefined)
  return { ref, current: mine.filter(v => v !== ref).pop() }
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
/** Enregistre une vidéo du jour. Celle de départ sert de référence ; la refaire le même jour la remplace. */
export async function saveTake(v: VideoRec): Promise<void> {
  const { ref } = comparePair(await listVideos(), v.date, v.seanceId)
  const redo = v.depart && ref?.depart && ref.date === v.date ? ref : undefined
  const { depart, ...rec } = v
  await saveVideo(depart && (!ref || redo) ? { ...rec, depart: true } : rec)
  if (redo) await deleteVideo(redo.id)
}
export const deleteVideo = (id: string) => tx('readwrite', s => s.delete(id))
export const listVideos = async (): Promise<VideoRec[]> => {
  try {
    const all = await tx<VideoRec[]>('readonly', s => s.getAll())
    return all.sort(byDate)
  } catch {
    return []
  }
}
