// Firebase sozlanmagan paytda ishlaydigan demo baza (localStorage).
// Boshida bo'sh: admin, bitta kompaniya va uning direktori. Odam va vazifalarni direktor o'zi qo'shadi.

export const STORAGE_KEY = 'wordkontrol:demo:v4';
const OLD_KEYS = ['wordkontrol:demo:v3'];

const COMPANY_ID = 'c-bahor';
const DIRECTOR_ID = 'c-bahor-dir';
const CREATED_AT = '2026-12-29T09:00:00.000Z';

const TEMPLATE_SEEDS = [
  { id: 'tpl-1', title: 'Haftalik hisobot', description: 'Jamoa haftalik natijalarini yozadi va rahbarga yuboradi.', points: 10, category: 'Hisobot' },
  { id: 'tpl-2', title: "Yangi shablon qo'shish", description: "Shablonlar bo'limiga yangi vazifa shabloni qo'shiladi.", points: 5, category: 'Kontent' },
  { id: 'tpl-3', title: 'Kodni tekshirish (PR review)', description: "Ochiq PR ko'rib chiqiladi va izoh yoziladi.", points: 15, category: 'Dasturlash' },
  { id: 'tpl-4', title: 'Dizaynni yangilash', description: 'Sahifa dizayni yangi uslubga keltiriladi.', points: 10, category: 'Dizayn' },
  { id: 'tpl-5', title: 'Mijoz bilan uchrashuv', description: 'Mijoz bilan uchrashib, talablar aniqlanadi.', points: 10, category: 'Muloqot' },
  { id: 'tpl-6', title: 'Testlarni yozish', description: 'Yangi funksiyalar uchun testlar yoziladi.', points: 10, category: 'Dasturlash' },
];

const POINT_RULE_SEEDS = [
  { id: 'pr-easy', points: 5 },
  { id: 'pr-mid', points: 10 },
  { id: 'pr-hard', points: 20 },
  { id: 'pr-ontime', points: 2 },
  { id: 'pr-late', points: -3 },
  { id: 'pr-thanks', points: 2 },
];

function buildDemoData() {
  return {
    companies: [
      {
        id: COMPANY_ID,
        name: 'Kafe Bahor',
        industry: 'Oziq-ovqat',
        plan: 'pro',
        directorName: 'Muzaffar Karimov',
        ownerUid: DIRECTOR_ID,
        // Mubina (tarif) modeli: Pro uchun to'langan o'rinlar va muddat
        seats: 12,
        paidUntil: '2027-01-20T23:59:59.999+05:00',
        active: true,
        memberCount: 1,
        createdAt: CREATED_AT,
      },
    ],
    users: [
      {
        uid: 'u-admin',
        name: 'Muzaffar',
        email: 'admin@wordkontrol.uz',
        password: 'admin123',
        role: 'admin',
        companyId: null,
        blocked: false,
        createdAt: CREATED_AT,
      },
      {
        uid: DIRECTOR_ID,
        name: 'Muzaffar Karimov',
        email: 'direktor@demo.uz',
        password: 'demo123',
        role: 'direktor',
        companyId: COMPANY_ID,
        jobTitle: 'Direktor',
        blocked: false,
        createdAt: CREATED_AT,
      },
    ],
    templates: TEMPLATE_SEEDS.map((item) => ({ ...item })),
    pointRules: POINT_RULE_SEEDS.map((item) => ({ ...item })),
    tasks: [],
    timeEntries: [],
    workSessions: [],
    goals: [],
    announcements: [],
    companyNews: [],
    journals: [],
    pointHistory: [],
    thanks: [],
    payments: [],
    inviteCodes: [],
  };
}

let memory = null;

export function ensureDemoData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    OLD_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch {
    // localStorage mavjud emas yoki bloklangan
  }
  if (memory) return memory;
  const data = buildDemoData();
  memory = data;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // xotirada saqlab turamiz
  }
  return data;
}

export function saveDemoData(data) {
  memory = data;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // xotirada saqlab turamiz
  }
}

// Kirish sahifasidagi tugmalar: direktor qo'shgan odamlar ham shu yerda chiqadi.
export function demoAccounts() {
  return ensureDemoData().users.filter((user) => user.password && !user.blocked);
}
