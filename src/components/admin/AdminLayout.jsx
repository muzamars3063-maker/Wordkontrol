import { useNavigate } from 'react-router-dom';
import { Building2, ClipboardList, Clock, LayoutDashboard, LayoutTemplate, Megaphone, Star, Users } from 'lucide-react';
import AppShell from '../AppShell.jsx';

// Admin panel menyusi. Har bir bo'limning egasi alohida.
export const ADMIN_MENU = [
  {
    title: 'Asosiy',
    items: [
      { to: '/admin', label: 'Umumiy holat', owner: 'Muzaffar', icon: LayoutDashboard, end: true },
      { to: '/admin/kompaniyalar', label: 'Kompaniyalar', owner: 'Mubina', icon: Building2 },
      { to: '/admin/foydalanuvchilar', label: 'Foydalanuvchilar', owner: 'Ibrohim', icon: Users },
    ],
  },
  {
    title: 'Ish',
    items: [
      { to: '/admin/vazifalar', label: 'Barcha vazifalar', owner: 'Azizbek', icon: ClipboardList },
      { to: '/admin/shablonlar', label: 'Shablonlar', owner: 'Muhammadsoli', icon: LayoutTemplate },
      { to: '/admin/ish-vaqtlari', label: 'Ish vaqtlari', owner: 'Asadbek', icon: Clock },
    ],
  },
  {
    title: 'Sozlash',
    items: [
      { to: '/admin/ball-qoidalari', label: 'Ball qoidalari', owner: 'Kamronbek', icon: Star },
      { to: '/admin/elonlar', label: "E'lonlar va jurnal", owner: 'Ismatilla', icon: Megaphone },
    ],
  },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  return (
    <AppShell
      groups={ADMIN_MENU}
      tag="Admin"
      notifications
      search={{
        placeholder: 'Kompaniya qidirish',
        onSearch: (text) => navigate(text ? `/admin?q=${encodeURIComponent(text)}` : '/admin'),
      }}
    />
  );
}
