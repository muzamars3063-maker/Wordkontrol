import { useEffect, useRef, useState } from 'react';
import { Button, Modal } from '../../components/ui.jsx';
import { VIDEO_MAX_CHARS, VIDEO_SECONDS } from '../../lib/startVideo.js';

const TYPES = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
const REASONS = {
  NotAllowedError: "Kameraga ruxsat berilmagan. Brauzer manzil qatoridagi kamera belgisidan ruxsat bering va qayta urining.",
  NotFoundError: 'Kamera topilmadi. Kamerani ulang va qayta urining.',
  NotReadableError: 'Kamera boshqa dasturda band. Uni yoping va qayta urining.',
};

function toDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Kamerani ochadi, qisqa video yozadi va onReady(video) ni chaqiradi. Taymer shundan keyin boshlanadi.
export default function StartCamera({ onReady, onClose }) {
  const [attempt, setAttempt] = useState(0);
  const [stage, setStage] = useState('opening');
  const [left, setLeft] = useState(VIDEO_SECONDS);
  const [error, setError] = useState('');
  const preview = useRef(null);
  const retried = useRef(false);
  const ready = useRef(onReady);
  ready.current = onReady;

  useEffect(() => {
    let active = true;
    let stream = null;
    let timer = null;
    const release = () => {
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    const fail = (text) => {
      if (!active) return;
      release();
      setError(text);
      setStage('error');
    };

    async function run() {
      setError('');
      setStage('opening');
      setLeft(VIDEO_SECONDS);
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        fail('Bu brauzer kamerani ocholmaydi. Chrome yoki Edge orqali kiring.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: 'user' },
          audio: false,
        });
        if (!active) {
          release();
          return;
        }
        preview.current.srcObject = stream;
        await preview.current.play();
        if (!active) return;

        const mimeType = TYPES.find((type) => MediaRecorder.isTypeSupported(type));
        const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 250000 });
        const parts = [];
        let finished = false;
        recorder.ondataavailable = (event) => event.data.size > 0 && parts.push(event.data);
        recorder.onerror = () => fail("Video yozilmadi. Qayta urinib ko'ring.");
        recorder.onstop = async () => {
          if (!active) return;
          if (!finished && !retried.current) {
            // Bir martalik uzilish: odamni bezovta qilmay qaytadan yoziladi.
            retried.current = true;
            setAttempt((count) => count + 1);
            return;
          }
          if (!finished) {
            fail("Kamera uzilib qoldi. Qayta urinib ko'ring.");
            return;
          }
          release();
          setStage('saving');
          try {
            const video = await toDataUrl(new Blob(parts, { type: recorder.mimeType }));
            if (!active) return;
            if (!parts.length || video.length > VIDEO_MAX_CHARS) throw new Error('size');
            await ready.current(video);
          } catch {
            fail("Video saqlanmadi, shuning uchun taymer boshlanmadi. Qayta urinib ko'ring.");
          }
        };
        recorder.start();
        setStage('recording');
        const until = Date.now() + VIDEO_SECONDS * 1000;
        timer = setInterval(() => {
          const rest = Math.max(0, Math.ceil((until - Date.now()) / 1000));
          setLeft(rest);
          if (Date.now() < until || recorder.state !== 'recording') return;
          clearInterval(timer);
          finished = true;
          recorder.stop();
        }, 200);
      } catch (reason) {
        fail(REASONS[reason?.name] ?? "Kamera ochilmadi. Qayta urinib ko'ring.");
      }
    }
    run();
    return () => {
      active = false;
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
          {stage === 'opening' ? 'Kamera ochilmoqda. Ruxsat so‘ralsa, ruxsat bering.' : stage === 'saving' ? 'Saqlanmoqda…' : 'Kameraga qarab turing. Video tugashi bilan taymer boshlanadi.'}
        </p>
      )}
      <p className="mt-2 text-xs text-[var(--muted)]">
        {VIDEO_SECONDS} soniyalik ovozsiz video yoziladi. Uni direktor, rahbar va admin ko'ra oladi.
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Bekor qilish
        </Button>
        {stage === 'error' ? <Button onClick={() => {
            retried.current = false;
            setAttempt((count) => count + 1);
          }}>Qayta urinish</Button> : null}
      </div>
    </Modal>
  );
}
