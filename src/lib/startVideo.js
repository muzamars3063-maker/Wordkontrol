// Ish boshlashdan oldingi qisqa video. ID si ish seansi bilan bir xil.
// Firebase'da startVideos to'plamida, demo rejimda shu brauzerning IndexedDB xotirasida turadi.
import { isFirebaseConfigured } from '../firebase/config.js';
import { getDocItem } from './store.js';

export const VIDEO_SECONDS = 5;
// Firestore hujjati 1 MB dan oshmaydi.
export const VIDEO_MAX_CHARS = 900000;
const STORE = 'startVideos';

function request(mode, run) {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open('wordkontrol', 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const base = opening.result;
      const transaction = base.transaction(STORE, mode);
      const result = run(transaction.objectStore(STORE));
      transaction.oncomplete = () => {
        base.close();
        resolve(result.result);
      };
      transaction.onabort = () => {
        base.close();
        reject(transaction.error);
      };
    };
  });
}

export const saveDemoVideo = (id, video) => request('readwrite', (store) => store.put(video, id));

export async function loadStartVideo(id) {
  if (isFirebaseConfigured) return (await getDocItem(STORE, id))?.video ?? null;
  return (await request('readonly', (store) => store.get(id))) ?? null;
}
