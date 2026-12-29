import { useEffect, useState } from 'react';
import { Modal } from '../../components/ui.jsx';
import { listClips, loadVideo } from '../../lib/startVideo.js';

const SPEEDS = [1, 4, 8];
const clock = (time) => new Date(time).toTimeString().slice(0, 5);
const chip = (on) =>
  `rounded-[10px] border px-3 py-2 text-sm tabular-nums transition hover:border-[var(--accent)] ${on ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)]'}`;

// Bitta bo'lak. Tugasa onEnded keyingisini qo'yadi.
function Player({ clip, speed, onEnded }) {
  const [state, setState] = useState({ src: '', text: 'Yuklanmoqda…' });
  useEffect(() => {
    let active = true;
    let url = '';
    setState({ src: '', text: 'Yuklanmoqda…' });
    loadVideo(clip.id)
      .then((video) => {
        if (!active) return;
        if (video instanceof Blob) url = URL.createObjectURL(video);
        setState({ src: url || video, text: 'Video bu qurilmada topilmadi.' });
      })
      .catch(() => active && setState({ src: '', text: "Videoni yuklab bo'lmadi." }));
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [clip.id]);
  if (!state.src) return <p className="grid aspect-[4/3] w-full place-items-center rounded-xl bg-[var(--bg)] text-sm text-[var(--muted)]">{state.text}</p>;
  return (
    <video
      key={state.src}
      ref={(element) => {
        if (element) element.playbackRate = speed;
      }}
      src={state.src}
      controls
      autoPlay
      muted
      playsInline
      onLoadedMetadata={(event) => {
        event.currentTarget.playbackRate = speed;
      }}
      onEnded={onEnded}
      onError={() => setState({ src: '', text: "Bu bo'lak buzilgan, ochilmadi." })}
      className="aspect-[4/3] w-full rounded-xl bg-[var(--bg)]"
    />
  );
}

// Tanlangan odamning shu kundagi videolari: boshlanishi va butun ish davomi, ketma-ket.
export default function StartVideos({ name, sessions, onClose }) {
  const [clips, setClips] = useState(null);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    let active = true;
    Promise.all(sessions.map(listClips))
      .then((lists) => active && setClips(lists.flat()))
      .catch(() => active && setError("Videolarni yuklab bo'lmadi. Oynani yopib, qayta oching."));
    return () => {
      active = false;
    };
    // Ro'yxat oyna ochilganda bir marta olinadi, ko'rib turganda o'zgarmaydi.
  }, []);

  return (
    <Modal open title={name} onClose={onClose}>
      {!clips ? (
        <p className="text-sm">{error || 'Yuklanmoqda…'}</p>
      ) : (
        <>
          <Player clip={clips[index]} speed={speed} onEnded={() => setIndex((now) => Math.min(now + 1, clips.length - 1))} />
          <div className="mt-3 flex items-center gap-2">
            <span className="mr-auto text-sm text-[var(--muted)]">
              {index + 1} / {clips.length}
            </span>
            {SPEEDS.map((value) => (
              <button key={value} type="button" aria-pressed={speed === value} className={chip(speed === value)} onClick={() => setSpeed(value)}>
                {value}x
              </button>
            ))}
          </div>
          <ul className="mt-4 flex max-h-[28vh] flex-wrap gap-2 overflow-y-auto">
            {clips.map((clip, position) => (
              <li key={clip.id}>
                <button type="button" aria-pressed={position === index} className={chip(position === index)} onClick={() => setIndex(position)}>
                  {clock(clip.start)}
                  {clip.first ? ' · boshladi' : ''}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
