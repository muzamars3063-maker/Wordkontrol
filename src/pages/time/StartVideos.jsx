import { useEffect, useState } from 'react';
import { Modal } from '../../components/ui.jsx';
import { loadStartVideo } from '../../lib/startVideo.js';

function Clip({ id, start }) {
  const [state, setState] = useState({ video: null, text: 'Yuklanmoqda…' });
  useEffect(() => {
    let active = true;
    loadStartVideo(id)
      .then((video) => active && setState({ video, text: 'Video bu qurilmada topilmadi.' }))
      .catch(() => active && setState({ video: null, text: "Videoni yuklab bo'lmadi." }));
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <li>
      <p className="mb-2 text-sm font-semibold">Boshlagan vaqti: {new Date(start).toTimeString().slice(0, 5)}</p>
      {state.video ? (
        <video src={state.video} controls muted playsInline className="aspect-[4/3] w-full rounded-xl bg-[var(--bg)]" />
      ) : (
        <p className="text-sm text-[var(--muted)]">{state.text}</p>
      )}
    </li>
  );
}

// Tanlangan odamning shu kundagi "ish boshladi" videolari.
export default function StartVideos({ name, sessions, onClose }) {
  return (
    <Modal open title={name} onClose={onClose}>
      <ul className="flex max-h-[65vh] flex-col gap-5 overflow-y-auto">
        {sessions.map((item) => (
          <Clip key={item.id} id={item.id} start={item.start} />
        ))}
      </ul>
    </Modal>
  );
}
