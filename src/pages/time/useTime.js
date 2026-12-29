import { useEffect, useState } from 'react';
import { collection, doc, onSnapshot, query, runTransaction, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../firebase/config.js';
import { ensureDemoData } from '../../lib/demo.js';
import { transition } from './time.js';

const key = (uid) => 'wordControl.time.' + uid;
const read = (uid) => JSON.parse(localStorage.getItem(key(uid)) || '[]');

export async function record(uid, action) {
  if (isFirebaseConfigured) {
    const ref = doc(db, 'users', uid);
    return runTransaction(db, async (tx) => {
      const profile = await tx.get(ref);
      const sessions = transition(profile.data().workSessions || [], action, Date.now());
      tx.update(ref, { workSessions: sessions });
    });
  }
  localStorage.setItem(key(uid), JSON.stringify(transition(read(uid), action, Date.now())));
  window.dispatchEvent(new Event('worktime'));
}

export function useTime(uid) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const fail = () => setError('Ish vaqtini yuklab bo‘lmadi. Sahifani yangilang.');
    const accept = (id, data) => ({ uid: id, name: data.name, sessions: data.workSessions || [] });
    if (isFirebaseConfigured) {
      if (uid)
        return onSnapshot(
          doc(db, 'users', uid),
          (snap) => {
            if (snap.exists()) setRows([accept(uid, snap.data())]);
            else fail();
          },
          fail,
        );
      return onSnapshot(
        query(collection(db, 'users'), where('role', '==', 'xodim')),
        (snap) => {
          setRows(snap.docs.map((d) => accept(d.id, d.data())));
        },
        fail,
      );
    }
    function refresh() {
      try {
        setRows(
          ensureDemoData()
            .users.filter((u) => (uid ? u.uid === uid : u.role === 'xodim'))
            .map((u) => ({ uid: u.uid, name: u.name, sessions: read(u.uid) })),
        );
      } catch {
        fail();
      }
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('worktime', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('worktime', refresh);
    };
  }, [uid]);
  return { rows, error, now };
}
