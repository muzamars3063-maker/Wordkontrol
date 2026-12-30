import { useEffect, useRef, useState } from 'react';
import { Button, Modal } from '../../components/ui.jsx';
import { VIDEO_MAX_CHARS, VIDEO_MIN_BYTES, VIDEO_SECONDS, VIDEO_TYPES, cameraError, isBlack, openCamera, toDataUrl } from '../../lib/startVideo.js';

// Kamerani ochadi, qisqa video yozadi va onReady(video) ni chaqiradi. Taymer shundan keyin boshlanadi.
export default function StartCamera({ onReady, onClose }) {
  const [attempt, setAttempt] = useState(0);
  const [stage, setStage] = useState('opening');
  const [left, setLeft] = useState(VIDEO_SECONDS);
  const [error, setError] = useState('');
  const [slow, setSlow] = useState(false);
  const preview = useRef(null);
  const retries = useRef(0);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let active = true;
    let stream = null;
    let timer = null;
    let later = null;
    // Brauzer ruxsat so'rovini ko'rsatmay qo'yishi mumkin: odam nima qilishni bilsin.
    const hint = setTimeout(() => setSlow(true), 6000);
    const release = () => {
      clearTimeout(hint);
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    const fail = (text) => {
      if (!active) return;
      release();
      setError(text);
      setStage('error');
    };

    // Vaqtinchalik uzilish: xato ko'rsatishdan oldin to'rt marta o'zi qayta uriniladi.
    const lost = (text) => {
      if (!active) return;
      if (retries.current >= 4) {
        fail(text);
        return;
      }
      retries.current += 1;
      release();
      later = setTimeout(() => active && setAttempt((count) => count + 1), 1000);
    };

    async function run() {
      setError('');
      setSlow(false);
      setStage('opening');
      setLeft(VIDEO_SECONDS);
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        fail('Bu brauzer kamerani ocholmaydi. Chrome yoki Edge orqali kiring.');
        return;
      }
      try {
        stream = await openCamera({ width: { ideal: 480 }, height: { ideal: 360 }, facingMode: 'user' });
        clearTimeout(hint);
        if (!active) {
          release();
          return;
        }
        preview.current.srcObject = stream;
        await preview.current.play();
        if (!active) return;

        const mimeType = VIDEO_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
        const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 250000 });
        const parts = [];
        let finished = false;
        let heard = performance.now();
        recorder.ondataavailable = (event) => {
          if (!event.data.size) return;
          parts.push(event.data);
          heard = performance.now();
        };
        let refused = false;
        recorder.onstop = async () => {
          if (!active || refused) return;
          const blob = new Blob(parts, { type: recorder.mimeType });
          if (!finished || blob.size < VIDEO_MIN_BYTES) {
            lost("Kamera uzilib qoldi. Qayta urinib ko'ring.");
            return;
          }
          release();
          setStage('saving');
          try {
            const video = await toDataUrl(blob);
            if (!active) return;
            if (video.length > VIDEO_MAX_CHARS) throw new Error('size');
            await ready.current(video);
          } catch {
            fail("Video saqlanmadi, shuning uchun taymer boshlanmadi. Qayta urinib ko'ring.");
          }
        };
        recorder.start(500);
        setStage('recording');
        const until = Date.now() + VIDEO_SECONDS * 1000;
        timer = setInterval(() => {
          const rest = Math.max(0, Math.ceil((until - Date.now()) / 1000));
          setLeft(rest);
          if (recorder.state !== 'recording') return;
          // 3 soniya kadr kelmasa, kamera qotgan: kutib o'tirmay qayta ochiladi.
          if (performance.now() - heard > 3000) {
            clearInterval(timer);
            recorder.stop();
            return;
          }
          if (Date.now() < until) return;
          clearInterval(timer);
          if (isBlack(preview.current)) {
            refused = true;
            fail("Kamera qora ko'rsatyapti. Kamera qopqog'ini oching yoki klaviaturadagi kamera tugmasini bosing, keyin qayta urining.");
            return;
          }
          finished = true;
          recorder.stop();
        }, 200);
      } catch (reason) {
        const text = cameraError(reason);
        if (reason?.name === 'NotAllowedError') fail(text);
        else lost(text);
      }
    }
    run();
    return () => {
      active = false;
      clearTimeout(later);
      release();
    };
  }, [attempt]);

  return (
    <Modal open title="Ishni boshlash" onClose={onClose}>
      <div className={`relative overflow-hidden rounded-xl bg-[var(--bg)] ${stage === 'error' ? 'hidden' : ''}`}>
        <video ref={preview} muted playsInline className="aspect-[4/3] w-full -scale-x-100 object-cover" />
        {stage === 'recording' ? (
          <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-[var(--panel)] px-3 py-1 text-sm font-semibold tabular-nums">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[var(--danger)]" />
            Yozilmoqda · {left}
          </span>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : (
        <p role="status" className="mt-4 text-sm">
          {stage === 'opening' ? (slow ? 'Kamera hali ochilmadi. Manzil qatoridagi kamera yoki qulf belgisini bosib, ruxsat bering. Kamera Zoom yoki Telegramda ochiq bo‘lsa, yoping.' : 'Kamera ochilmoqda. Ruxsat so‘ralsa, ruxsat bering.') : stage === 'saving' ? 'Saqlanmoqda…' : 'Kameraga qarab turing. Video tugashi bilan taymer boshlanadi.'}
        </p>
      )}
      <p className="mt-2 text-xs text-[var(--muted)]">
        Kamera ish yakunlanguncha yozib turadi, tanaffusda o'chadi. Ovoz yozilmaydi. Ish tugagach videoni direktor, rahbar va admin ko'radi.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Bekor qilish
        </Button>
        {stage === 'error' ? (
          <Button
            onClick={() => {
              retries.current = 0;
              setAttempt((count) => count + 1);
            }}
          >
            Qayta urinish
          </Button>
        ) : null}
      </div>
    </Modal>
  );
}
