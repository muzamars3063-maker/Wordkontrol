// Ibrohim: Jamoa. A'zolar ro'yxati va direktor uchun QR taklif kodi.
import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Avatar, Badge, Button, Card, EmptyState, SearchField } from '../../components/ui.jsx';
import { ROLE_LABELS, useAuth } from '../../lib/auth.jsx';
import { removeDocItem, setDocItem, useCollection } from '../../lib/store.js';

const ORDER = ['direktor', 'rahbar', 'xodim', 'mehmon'];
const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

// 8 belgi, adashtiradigan 0/O va 1/I yo'q. Kod kompaniyaga kirish beradi, shuning uchun crypto bilan.
function newCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return [...crypto.getRandomValues(new Uint8Array(8))].map((byte) => alphabet[byte % 32]).join('');
}

function Invite({ user }) {
  const { items: codes, loading } = useCollection('inviteCodes', (item) => item.companyId === user.companyId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const code = [...codes].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0]?.id;
  const url = code ? `${window.location.origin}/kirish/qr?code=${code}` : '';

  async function run(action, done) {
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await action();
      setMessage({ text: done });
    } catch {
      setMessage({ bad: true, text: "Bajarilmadi. Qayta urinib ko'ring." });
    } finally {
      setBusy(false);
    }
  }
  const clear = () => Promise.all(codes.map((item) => removeDocItem('inviteCodes', item.id)));
  const create = () =>
    run(async () => {
      // Eski kod ishlamay qoladi.
      await clear();
      await setDocItem('inviteCodes', newCode(), { companyId: user.companyId, createdBy: user.uid, createdAt: new Date().toISOString() });
    }, 'Yangi kod tayyor.');

  return (
    <Card title="QR bilan qo'shish">
      <p className="-mt-2 text-sm text-[var(--muted)]">
        Odam kodni skanerlaydi, ismini yozadi va parolsiz kiradi. U mehmon bo'ladi: faqat o'z kuni va o'z vazifalarini ko'radi.
      </p>
      {code ? (
        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
          <QRCodeSVG value={url} title="Jamoaga kirish QR kodi" size={168} marginSize={2} className="shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="text-2xl font-bold tracking-widest">{code}</p>
            <p className="mt-1 break-all text-xs text-[var(--muted)]">{url}</p>
            {isLocal ? (
              <p className="mt-2 text-sm text-[var(--muted)]">Sayt hozir faqat shu kompyuterda ochiladi. Telefonda ishlashi uchun uni internetga qo'yish kerak.</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => run(() => navigator.clipboard.writeText(url), 'Havola nusxalandi.')}>
                Havolani nusxalash
              </Button>
              <Button variant="ghost" disabled={busy} onClick={create}>
                Kodni yangilash
              </Button>
              <Button variant="ghost" disabled={busy} onClick={() => run(clear, "Kod o'chirildi. Endi u bilan kirib bo'lmaydi.")}>
                O'chirish
              </Button>
            </div>
          </div>
        </div>
      ) : loading ? null : (
        <Button className="mt-4" disabled={busy} onClick={create}>
          QR kod yaratish
        </Button>
      )}
      {message ? (
        <p role={message.bad ? 'alert' : 'status'} className={`mt-4 text-sm ${message.bad ? 'text-[var(--danger)]' : 'text-[var(--ok)]'}`}>
          {message.text}
        </p>
      ) : null}
    </Card>
  );
}

export default function TeamPage() {
  const { user } = useAuth();
  const { items: users, loading, error } = useCollection('users', (item) => item.companyId === user.companyId);
  const [search, setSearch] = useState('');
  const members = useMemo(
    () => users.filter((item) => !item.blocked).sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role) || a.name.localeCompare(b.name)),
    [users]
  );
  const query = search.trim().toLowerCase();
  const list = members.filter((item) => `${item.name} ${item.jobTitle ?? ''} ${ROLE_LABELS[item.role]}`.toLowerCase().includes(query));

  if (loading) return <p>Yuklanmoqda…</p>;
  if (error) return <p role="alert">Jamoani yuklab bo'lmadi. Sahifani yangilang.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-[40px]">Jamoa · {members.length}</h1>
        <SearchField label="Ism yoki lavozim" value={search} onChange={(event) => setSearch(event.target.value)} className="w-full sm:w-64" />
      </div>
      {user.role === 'direktor' ? <Invite user={user} /> : null}
      {list.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((member) => (
            <li key={member.uid} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-5">
              <Avatar name={member.name} />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">
                  {member.name}
                  {member.uid === user.uid ? ' (siz)' : ''}
                </p>
                {member.jobTitle && member.jobTitle !== ROLE_LABELS[member.role] ? (
                  <p className="break-words text-sm text-[var(--muted)]">{member.jobTitle}</p>
                ) : null}
              </div>
              <Badge tone={member.role === 'direktor' ? 'accent' : 'neutral'}>{ROLE_LABELS[member.role]}</Badge>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Bunday odam topilmadi" />
      )}
    </div>
  );
}
