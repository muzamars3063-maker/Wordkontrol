import { ClipboardList, Clock, CreditCard, LayoutDashboard, Star, Target, Users } from 'lucide-react';
import AppShell from './AppShell.jsx';
import { useAuth } from '../lib/auth.jsx';
import { isManager } from '../lib/roles.js';
import { useCollection } from '../lib/store.js';
import { DIRECTOR_EXTRAS } from './company/extras.js';

// roles: band kimga ko'rinadi (berilmasa hammaga). short: telefondagi qisqa nomi.
const PANEL_GROUPS = [
  {
    title: 'Ish',
    items: [
      { to: '/panel', label: 'Panel', icon: LayoutDashboard, end: true, roles: ['direktor'] },
      { to: '/panel/doska', label: 'Vazifalar', icon: ClipboardList },
      { to: '/panel/maqsadlar', label: 'Maqsadlar', short: 'Maqsad', icon: Target },
      { to: '/panel/ish-vaqtlari', label: 'Ish vaqtlari', short: 'Vaqt', icon: Clock },
    ],
  },
  {
    title: 'Jamoa',
    items: [
      { to: '/panel/jamoa', label: 'Jamoa', icon: Users },
      { to: '/panel/reyting', label: 'Reyting', icon: Star },
      { to: '/panel/obuna', label: 'Obuna', icon: CreditCard, roles: ['direktor'] },
    ],
  },
  { title: 'Kompaniya', items: DIRECTOR_EXTRAS },
];

const WORK_GROUPS = [
  {
    title: 'Ish',
    items: [
      { to: '/ish', label: 'Mening kunim', short: 'Kunim', icon: Clock, end: true },
      { to: '/ish/doska', label: 'Vazifalar', icon: ClipboardList, roles: ['xodim'] },
      { to: '/ish/maqsadlar', label: 'Maqsadlar', short: 'Maqsad', icon: Target, roles: ['xodim'] },
    ],
  },
  {
    title: 'Jamoa',
    items: [
      { to: '/ish/jamoa', label: 'Jamoa', icon: Users, roles: ['xodim'] },
      { to: '/ish/reyting', label: 'Reyting', icon: Star, roles: ['xodim'] },
    ],
  },
];

// Direktor, rahbar, xodim va mehmon uchun ish maydoni.
export default function CompanyLayout({ area }) {
  const { user } = useAuth();
  // Nom Sozlamalarda o'zgarsa, tepada ham darhol yangilanadi.
  const { items: companies } = useCollection('companies', (item) => item.id === user.companyId);
  const groups = (area === 'panel' ? PANEL_GROUPS : WORK_GROUPS)
    .map((group) => ({ ...group, items: group.items.filter((item) => !item.roles || item.roles.includes(user.role)) }))
    .filter((group) => group.items.length > 0);
  // Jurnalni firestore.rules faqat rahbar va direktorga ochadi.
  return <AppShell groups={groups} tag={companies[0]?.name ?? user.companyName} notifications={isManager(user)} bottomNav />;
}
