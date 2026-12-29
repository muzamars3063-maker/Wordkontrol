import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui.jsx';
import { useAuth } from '../../lib/auth.jsx';
import { WORKER_ROLES } from '../../lib/roles.js';
import { CAMERA_ERRORS, VIDEO_MIN_BYTES, VIDEO_TYPES, dropOldDemoClips, saveClip } from '../../lib/startVideo.js';
import { useCollection } from '../../lib/store.js';
import { MAX_SHIFT } from './time.js';

// Bo'lak shu vaqtda yoki shu hajmda kesiladi: sayt yopilib qolsa ham oldingi bo'laklar saqlangan bo'ladi.
const CLIP_MS = 60000;
const CLIP_BYTES = 600000;
// Kamera uzilsa, odamni bezovta qilishdan oldin shuncha marta o'zi qayta uriniladi.
const RETRIES = 8;
const RETRY_MS = 2000;
// Shuncha vaqt kadr kelmasa, kamera qotib qolgan hisoblanadi.
const STALL_MS = 8000;

function Recorder({ user }) {
  const { items } = useCollection('workSessions', (item) => item.uid === user.uid);
  const [attempt, setAttempt] = useState(0);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [unsaved, setUnsaved] = useState(false);
  const preview = useRef(null);

  const last = [...items].sort((a, b) => a.start - b.start).at(-1);
  const working = last && !last.end && !last.pausedAt && Date.now() - last.start < MAX_SHIFT;
  const sessionId = working ? last.id : '';
  const startedAt = working ? last.start : 0;

  useEffect(() => {
    if (preview.current) preview.current.srcObject = stream;
  }, [stream]);

  useEffect(() => {
    setError('');
    setUnsaved(false);
    if (!sessionId) return undefined;
    const owner = { uid: user.uid, companyId: user.companyId };
    const waiting = new AbortController();
    let active = true;
    let camera = null;
    let recorder = null;
    let unlock = null;
    let empty = 0;
    let retries = 0;
    let timer = null;
    let watch = null;

    function shutdown() {
      clearTimeout(timer);
      clearInterval(watch);
      if (recorder?.state === 'recording') recorder.stop();
      camera?.getTracks().forEach((track) => track.stop());
      setStream(null);
      unlock?.();
    }
    function fail(text) {
      if (!active) return;
      active = false;
      shutdown();
      setError(text);
    }

    // Vaqtinchalik uzilish: ruxsat berilmagan bo'lsa qayta urinish foydasiz.
    function lost(text) {
      if (!active) return;
      if (retries >= RETRIES) {
        fail(text);
        return;
      }
      retries += 1;
      empty = 0;
      camera?.getTracks().forEach((track) => track.stop());
      timer = setTimeout(open, RETRY_MS);
    }

    function recordClip() {
      const parts = [];
      const start = Date.now();
      let size = 0;
      let heard = performance.now();
      let stalled = false;
      const mimeType = VIDEO_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const current = new MediaRecorder(camera, { mimeType, videoBitsPerSecond: 60000 });
      recorder = current;
      current.ondataavailable = (event) => {
        if (event.data.size) parts.push(event.data);
        if (event.data.size > 200) heard = performance.now();
        size += event.data.size;
        if (current.state === 'recording' && (Date.now() - start >= CLIP_MS || size >= CLIP_BYTES)) current.stop();
      };
      current.onstop = () => {
        const end = Date.now();
        const usable = size >= VIDEO_MIN_BYTES;
        clearInterval(watch);
        empty = usable ? 0 : empty + 1;
        if (usable && !stalled) retries = 0;
        if (active) {
          if (end - startedAt >= MAX_SHIFT) {
            active = false;
            shutdown();
          } else if (camera.getVideoTracks()[0].readyState !== 'live' || stalled || empty > 3) {
            lost("Kamera o'chib qoldi. Uni qayta yoqing.");
          } else {
            recordClip();
          }
        }
        if (!usable) return;
        saveClip(owner, sessionId, { start, end, blob: new Blob(parts, { type: current.mimeType }) })
          .then(() => setUnsaved(false))
          .catch(() => setUnsaved(true));
      };
      current.start(2000);
      watch = setInterval(() => {
        if (current.state !== 'recording' || performance.now() - heard < STALL_MS) return;
        stalled = true;
        current.stop();
      }, 2000);
    }

    async function open() {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        fail('Bu brauzer kamerani ocholmaydi. Chrome yoki Edge orqali kiring.');
        return;
      }
      try {
        camera = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 }, frameRate: { ideal: 10 }, facingMode: 'user' },
          audio: false,
        });
        if (!active) {
          camera.getTracks().forEach((track) => track.stop());
          return;
        }
        camera.getVideoTracks()[0].onended = () => {
          if (recorder?.state === 'recording') recorder.stop();
        };
        recordClip();
        setStream(camera);
      } catch (reason) {
        const text = CAMERA_ERRORS[reason?.name] ?? "Kamera ochilmadi. Qayta urinib ko'ring.";
        if (reason?.name === 'NotAllowedError') fail(text);
        else lost(text);
      }
    }

    dropOldDemoClips().catch(() => {});
    if (navigator.locks) {
      // Sayt ikki oynada ochiq bo'lsa, faqat bittasi yozadi. U yopilsa, ikkinchisi davom ettiradi.
      navigator.locks
        .request('wordkontrol-camera', { signal: waiting.signal }, () => {
          if (!active) return undefined;
          return new Promise((resolve) => {
            unlock = resolve;
            open();
          });
        })
        .catch(() => {});
    } else {
      open();
    }
    return () => {
      active = false;
      waiting.abort();
      shutdown();
    };
  }, [sessionId, startedAt, user.uid, user.companyId, attempt]);

  if (!sessionId || (!stream && !error)) return null;
  if (error) {
    return (
      <div role="alert" className="fixed inset-x-3 bottom-20 z-[60] mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--danger)] bg-[var(--panel)] p-4 text-sm lg:bottom-4">
        <p className="min-w-0 flex-1 basis-48">Ish ketyapti, lekin kamera yozmayapti. {error}</p>
        <Button onClick={() => setAttempt((count) => count + 1)}>Kamerani yoqish</Button>
      </div>
    );
  }
  return (
    <div className="pointer-events-none fixed bottom-20 right-3 z-[60] w-28 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] lg:bottom-4 lg:right-4 lg:w-36">
      <video ref={preview} autoPlay muted playsInline className="aspect-[4/3] w-full -scale-x-100 object-cover" />
      <p className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-semibold">
        <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[var(--danger)]" />
        {unsaved ? 'Video saqlanmadi' : 'Yozilmoqda'}
      </p>
    </div>
  );
}

// Butun saytda turadi: xodim boshqa sahifaga o'tsa ham kamera uzilmaydi.
// Ish boshlangach yoqiladi, tanaffusda va yakunlanganda o'chadi.
export default function WorkCamera() {
  const { user } = useAuth();
  if (!user || !WORKER_ROLES.includes(user.role)) return null;
  return <Recorder key={user.uid} user={user} />;
}
