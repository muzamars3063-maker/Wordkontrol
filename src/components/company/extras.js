import { Megaphone, MonitorPlay, Settings } from 'lucide-react';

// Faqat direktorga. Kompyuterda yon menyuda, telefonda Panel sahifasi tepasida turadi.
export const DIRECTOR_EXTRAS = [
  { to: '/panel/katta-ekran', label: 'Katta ekran', icon: MonitorPlay },
  { to: '/panel/elonlar', label: "E'lonlar", icon: Megaphone },
  { to: '/panel/sozlamalar', label: 'Sozlamalar', icon: Settings },
].map((item) => ({ ...item, roles: ['direktor'], sideOnly: true }));
