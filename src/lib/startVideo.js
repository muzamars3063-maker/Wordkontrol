// Ish videolari. Ikki xil: seans boshidagi qisqa video (ID si seansniki bilan bir xil)
// va ish davomidagi bo'laklar (workClips: qaysi seans, qachondan qachongacha).
// Videoning o'zi Firebase'da startVideos to'plamida, demo rejimda shu brauzerning IndexedDB xotirasida.
import { isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';
import { createMany, getDocItem, listDocs, newId } from './store.js';

export const VIDEO_SECONDS = 5;
// Firestore hujjati 1 MB dan oshmaydi.
export const VIDEO_MAX_CHARS = 900000;
// Kamera kadr bermay qolsa, faylda faqat bosh qism (110 baytcha) bo'ladi va u ochilmaydi.
// Qorong'i yoki qimirlamagan tasvir ham juda kichik chiqadi, shuning uchun chegara past.
export const VIDEO_MIN_BYTES = 400;
export const VIDEO_TYPES = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
const CAMERA_ERRORS = {
  NotAllowedError: 'Kameraga ruxsat berilmagan. Brauzer manzil qatoridagi kamera belgisidan ruxsat bering va qayta urining.',
  NotFoundError: 'Kamera topilmadi. Kamerani ulang va qayta urining.',
  NotReadableError: 'Kamera boshqa dasturda band. Uni yoping va qayta urining.',
};

// Xato nomi ham yoziladi: muammoni shu bo'yicha topish mumkin.
export function cameraError(reason) {
  if (reason?.name === 'NotAllowedError' && /system/i.test(reason.message)) {
    return "Windows kamerani brauzerga yopib qo'ygan. Sozlamalar → Maxfiylik → Kamera bo'limida ruxsat bering.";
  }
  return CAMERA_ERRORS[reason?.name] ?? `Kamera ochilmadi (${reason?.name ?? "noma'lum xato"}). Qayta urinib ko'ring.`;
}

// Ba'zi kameralar so'ralgan o'lchamni ko'tarmaydi: unda kameraning o'z sozlamasi bilan ochiladi.
export async function openCamera(video) {
  try {
    return await navigator.mediaDevices.getUserMedia({ video, audio: false });
  } catch (reason) {
    if (reason?.name === 'NotAllowedError' || reason?.name === 'NotFoundError') throw reason;
    return navigator.mediaDevices.getUserMedia({ video: true, audio: false });
  }
}

// Qopqog'i yopiq kamera butunlay qora tasvir beradi.
export function isBlack(video) {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 24;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(video, 0, 0, 32, 24);
  return context.getImageData(0, 0, 32, 24).data.every((value, index) => index % 4 === 3 || value < 20);
}

const STORE = 'startVideos';
// Demo'da ish videolari shuncha kun saqlanadi, aks holda disk to'lib ketadi.
const KEEP_DAYS = 7;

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
        resolve(result?.result);
      };
      transaction.onabort = () => {
        base.close();
        reject(transaction.error);
      };
    };
  });
}

export function toDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export const saveDemoVideo = (id, video) => request('readwrite', (store) => store.put(video, id));

// Video matn (data:) yoki Blob bo'lib qaytadi.
export async function loadVideo(id) {
  if (isFirebaseConfigured) return (await getDocItem(STORE, id))?.video ?? null;
  return (await request('readonly', (store) => store.get(id))) ?? null;
}

export async function saveClip(owner, sessionId, { start, end, blob }) {
  const id = newId('workClips');
  const writes = [{ name: 'workClips', id, data: { ...owner, sessionId, start, end } }];
  if (isFirebaseConfigured) writes.push({ name: STORE, id, data: { ...owner, createdAt: end, video: await toDataUrl(blob) } });
  else await saveDemoVideo(id, blob);
  await createMany(writes);
}

// Seansning hamma videosi vaqt tartibida, birinchisi boshlanish videosi.
export async function listClips(session) {
  const clips = await listDocs('workClips', (item) => item.sessionId === session.id, { sessionId: session.id });
  return [{ id: session.id, start: session.start, first: true }, ...clips.sort((a, b) => a.start - b.start)];
}

export async function dropOldDemoClips() {
  if (isFirebaseConfigured) return;
  const limit = Date.now() - KEEP_DAYS * 86400000;
  const isOld = (item) => item.end < limit;
  const old = (ensureDemoData().workClips ?? []).filter(isOld);
  if (!old.length) return;
  await request('readwrite', (store) => old.forEach((item) => store.delete(item.id)));
  const data = ensureDemoData();
  saveDemoData({ ...data, workClips: data.workClips.filter((item) => !isOld(item)) });
}
