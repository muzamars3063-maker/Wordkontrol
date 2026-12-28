// Dizayn tizimi: ranglar, yozuvlar va hamma umumiy komponentlar bir joyda (/dizayn).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Trash2 } from 'lucide-react';
import {
  Avatar, Badge, Brand, Button, Card, Checkbox, EmptyState, Field, IconButton, Modal,
  Pagination, SearchField, SelectField, Table, Tabs, Toggle, Tooltip,
} from '../components/ui.jsx';

const COLORS = [
  ['Asosiy fon', '--bg'], ['Ikkinchi fon', '--bg-2'], ['Karta', '--panel'], ["Ko'tarilgan", '--panel-soft'],
  ['Chegara', '--border'], ['Matn', '--text'], ['Ikkinchi matn', '--muted'], ['Xira matn', '--faint'],
  ['Urg\'u', '--accent'], ['Muvaffaqiyat', '--ok'], ['Xato', '--danger'],
];
const ROWS = [
  { id: 1, name: 'Kafe Bahor', plan: 'Pro' },
  { id: 2, name: "Do'kon Baraka", plan: 'Bepul' },
];

export default function DesignSystem() {
  const [modal, setModal] = useState(false);
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState('kun');
  const [page, setPage] = useState(1);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <header className="flex h-16 items-center border-b border-[var(--border)] bg-[var(--bg-2)] px-4 sm:px-8">
        <Link to="/" aria-label="Wordkontrol bosh sahifa"><Brand /></Link>
      </header>
      <main className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-8">
        <h1 className="text-[28px] font-bold tracking-tight sm:text-[40px]">Dizayn tizimi</h1>

        <Card title="Ranglar">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {COLORS.map(([name, token]) => (
              <li key={token} className="text-sm">
                <span className="block h-16 rounded-[10px] border border-[var(--border)]" style={{ background: `var(${token})` }} />
                <span className="mt-2 block">{name}</span>
                <code className="text-xs text-[var(--faint)]">{token}</code>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Yozuvlar (Inter)">
          <p className="text-[32px] font-bold leading-tight sm:text-[40px]">Asosiy sarlavha 40</p>
          <p className="mt-3 text-[28px] font-semibold leading-tight">Bo'lim sarlavhasi 28</p>
          <p className="mt-3 text-lg font-semibold">Karta sarlavhasi 18</p>
          <p className="mt-3 text-sm text-[var(--muted)]">Oddiy matn 14</p>
          <p className="mt-3 text-xs font-medium text-[var(--faint)]">Kichik yozuv 12</p>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title="Tugmalar">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Asosiy</Button>
              <Button variant="outline">Ikkinchi</Button>
              <Button variant="ghost">Yengil</Button>
              <Button disabled>O'chiq</Button>
              <IconButton label="Bildirishnoma" icon={Bell} />
              <Tooltip text="O'chirish"><IconButton label="O'chirish" icon={Trash2} /></Tooltip>
            </div>
          </Card>
          <Card title="Belgilar">
            <div className="flex flex-wrap items-center gap-3">
              <Badge>Yangi</Badge>
              <Badge tone="accent">Ishda</Badge>
              <Badge tone="ok">Qabul qilindi</Badge>
              <Badge tone="danger">Qaytarildi</Badge>
              <Avatar name="Aziza Karimova" />
            </div>
          </Card>
          <Card title="Maydonlar">
            <div className="flex flex-col gap-4">
              <Field id="ds-name" label="Ism" placeholder="Ism va familiya" />
              <Field id="ds-error" label="Email" defaultValue="ali@" error="Email noto'g'ri yozilgan." />
              <SelectField id="ds-select" label="Rol" options={['Xodim', 'Rahbar']} />
              <SearchField />
            </div>
          </Card>
          <Card title="Tanlovlar">
            <div className="flex flex-col items-start gap-5">
              <Checkbox label="Faqat kechikkanlar" defaultChecked />
              <Toggle label="Bildirishnomalar" checked={on} onChange={setOn} />
              <Tabs label="Davr" items={[{ value: 'kun', label: 'Kun' }, { value: 'hafta', label: 'Hafta' }]} value={tab} onChange={setTab} />
              <Button variant="outline" onClick={() => setModal(true)}>Oynani ochish</Button>
            </div>
          </Card>
          <Card title="Jadval">
            <Table columns={[{ key: 'name', label: 'Kompaniya' }, { key: 'plan', label: 'Tarif' }]} rows={ROWS} />
            <Pagination page={page} pages={3} onChange={setPage} />
          </Card>
          <Card title="Bo'sh holat">
            <EmptyState title="Vazifa yo'q" text="Birinchi vazifani qo'shing." action={<Button>Vazifa qo'shish</Button>} />
          </Card>
        </div>
      </main>
      <Modal open={modal} title="Vazifa o'chirilsinmi?" onClose={() => setModal(false)}>
        <p className="text-sm text-[var(--muted)]">Bu namuna oyna.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setModal(false)}>Bekor qilish</Button>
          <Button onClick={() => setModal(false)}>O'chirish</Button>
        </div>
      </Modal>
    </div>
  );
}
