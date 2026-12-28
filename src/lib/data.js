import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData } from './demo.js';

// Obuna qoidasi: Pro tarif har xodimga oyiga 15 000 so'm; bepul tarif 5 kishigacha.
export const PRO_PRICE_PER_EMPLOYEE = 15000;
export const FREE_EMPLOYEE_LIMIT = 5;

export const PLAN_LABELS = { free: 'Bepul', pro: 'Pro' };

export function formatMoney(value) {
  const amount = Math.round(Number(value) || 0);
  return `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value.toDate === 'function') return value.toDate();
  return null;
}

export function formatDate(value) {
  const date = toDate(value);
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}

export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return '—';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDate(date)} ${hours}:${minutes}`;
}

// Soniya -> "2 soat 15 daqiqa" yoki "45 daqiqa"
export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) return `${hours} soat ${minutes} daq`;
  if (minutes > 0) return `${minutes} daqiqa`;
  return `${total} soniya`;
}

// Soniya -> "02:14:36" (taymer ko'rinishi)
export function formatClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = String(Math.floor(total / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const secs = String(total % 60).padStart(2, '0');
  return `${hours}:${minutes}:${secs}`;
}

export function initials(name) {
  return String(name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

// E'lon shu odamga hozir ko'rinadimi: kompaniyasi va oxirgi kuni bo'yicha.
export function isAnnouncementVisible(item, companyId, now = new Date()) {
  if (item.companyId && item.companyId !== companyId) return false;
  return !item.visibleUntil || new Date(`${item.visibleUntil}T23:59:59`) >= now;
}

// Admin "Umumiy holat" sahifasi uchun ko'rsatkichlar.
// Firebase sozlangan bo'lsa Firestore'dan, aks holda demo ma'lumotlardan oladi.
export async function loadOverview() {
  let companies = [];
  let users = [];
  let tasks = [];

  if (isFirebaseConfigured) {
    const [companiesSnap, usersSnap, tasksSnap] = await Promise.all([
      getDocs(collection(db, 'companies')),
      getDocs(collection(db, 'users')),
      getDocs(collection(db, 'tasks')),
    ]);
    companies = companiesSnap.docs.map((item) => ({ id: item.id, ...item.data() }));
    users = usersSnap.docs.map((item) => ({ uid: item.id, ...item.data() }));
    tasks = tasksSnap.docs.map((item) => ({ id: item.id, ...item.data() }));
  } else {
    const demo = ensureDemoData();
    companies = demo.companies;
    users = demo.users;
    tasks = demo.tasks;
  }

  const peopleByCompany = new Map();
  users.forEach((item) => {
    if (!item.companyId) return;
    peopleByCompany.set(item.companyId, (peopleByCompany.get(item.companyId) ?? 0) + 1);
  });

  const rows = companies.map((company) => ({
    ...company,
    people: peopleByCompany.get(company.id) ?? 0,
  }));

  // Muddati tugagan yoki to'xtatilgan kompaniya tushum bermaydi. Pro'da to'langan o'rinlar sanaladi.
  const now = new Date();
  const proCompanies = rows.filter(
    (company) => company.plan === 'pro' && company.active !== false && toDate(company.paidUntil) >= now
  );
  const monthlyRevenue = proCompanies.reduce(
    (sum, company) => sum + (company.seats ?? company.people) * PRO_PRICE_PER_EMPLOYEE,
    0
  );

  const sorted = [...rows].sort((a, b) => {
    const aTime = toDate(a.createdAt)?.getTime() ?? 0;
    const bTime = toDate(b.createdAt)?.getTime() ?? 0;
    return bTime - aTime;
  });

  return {
    demo: !isFirebaseConfigured,
    totals: {
      companies: rows.length,
      people: users.length,
      tasks: tasks.length,
      monthlyRevenue,
      freeCompanies: rows.length - proCompanies.length,
      proCompanies: proCompanies.length,
    },
    companies: sorted,
  };
}
