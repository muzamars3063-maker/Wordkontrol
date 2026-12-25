// Firebase sozlanmagan paytda ishlatiladigan demo ma'lumotlar (localStorage).
// Kompaniyalar, foydalanuvchilar va vazifalar namunasi.

const STORAGE_KEY = 'birga:demo:v1';

const FIRST_NAMES = [
  'Ali', 'Dilnoza', 'Sardor', 'Madina', 'Jasur', 'Malika',
  'Bekzod', 'Nilufar', 'Otabek', 'Sevinch', 'Aziz', 'Shahzoda',
  'Umid', 'Gulnora', 'Farrux', 'Zilola', 'Davron', 'Iroda',
];

const LAST_NAMES = [
  'Karimov', 'Yusupova', 'Toshmatov', 'Rahimova', 'Sobirov',
  'Islomova', 'Ergashev', 'Qodirova', 'Mirzayev', 'Sattorova',
  'Xolmatov', 'Umarova', 'Nazarov', 'Abdullayeva',
];

const COMPANY_SEEDS = [
  { id: 'c-kafedra', name: 'Kafedra IT', industry: "Ta'lim", plan: 'pro', employees: 9, directorName: 'Muzaffar Karimov', directorEmail: 'direktor@demo.uz', createdAt: '2026-11-04' },
  { id: 'c-navoiy', name: 'Navoiy Dizayn', industry: 'Dizayn', plan: 'pro', employees: 7, createdAt: '2026-11-12' },
  { id: 'c-logistika', name: 'Toshkent Logistika', industry: 'Logistika', plan: 'free', employees: 3, createdAt: '2026-11-18' },
  { id: 'c-silkroad', name: 'Silk Road Soft', industry: 'IT', plan: 'pro', employees: 12, createdAt: '2026-11-21' },
  { id: 'c-hunarmand', name: 'Buxoro Hunarmand', industry: 'Ishlab chiqarish', plan: 'free', employees: 2, createdAt: '2026-11-26' },
  { id: 'c-tour', name: 'Samarkand Tour', industry: 'Turizm', plan: 'pro', employees: 9, createdAt: '2026-11-30' },
  { id: 'c-food', name: 'Fast Food Uz', industry: 'Oziq-ovqat', plan: 'pro', employees: 6, createdAt: '2026-12-03' },
  { id: 'c-tekstil', name: 'Andijon Tekstil', industry: 'Ishlab chiqarish', plan: 'pro', employees: 11, createdAt: '2026-12-07' },
  { id: 'c-edumax', name: 'Edumax', industry: "Ta'lim", plan: 'free', employees: 5, createdAt: '2026-12-10' },
  { id: 'c-qurilish', name: 'Qarshi Qurilish', industry: 'Qurilish', plan: 'pro', employees: 5, createdAt: '2026-12-14' },
  { id: 'c-media', name: 'Nukus Media', industry: 'Media', plan: 'free', employees: 2, createdAt: '2026-12-18' },
  { id: 'c-savdo', name: 'Termiz Savdo', industry: 'Savdo', plan: 'pro', employees: 2, createdAt: '2026-12-21' },
];

const TASK_TITLES = [
  'Haftalik hisobot tayyorlash',
  "Yangi shablon qo'shish",
  'Mijoz bilan uchrashuv',
  'Kodni tekshirish (PR review)',
  'Dizaynni yangilash',
  'Testlarni yozish',
  'Vazifalarni taqsimlash',
  "Saytga e'lon joylash",
];

const TASK_STATUSES = ['done', 'doing', 'todo', 'done', 'doing'];

export const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@birga.uz', password: 'admin123' },
  { role: 'direktor', email: 'direktor@demo.uz', password: 'demo123' },
  { role: 'xodim', email: 'xodim@demo.uz', password: 'demo123' },
];

function buildDemoData() {
  const companies = [];
  const users = [];
  const tasks = [];

  users.push({
    uid: 'u-admin',
    name: 'Muzaffar',
    email: 'admin@birga.uz',
    password: 'admin123',
    role: 'admin',
    companyId: null,
    createdAt: '2026-11-01',
  });

  let nameIndex = 0;
  let taskIndex = 0;

  COMPANY_SEEDS.forEach((seed, companyIndex) => {
    const created = new Date(`${seed.createdAt}T09:00:00Z`).getTime();
    const slack = companyIndex * 37 * 60 * 1000;
    const createdAt = new Date(created + slack).toISOString();

    const directorName = seed.directorName ?? `${FIRST_NAMES[companyIndex % FIRST_NAMES.length]} ${LAST_NAMES[companyIndex % LAST_NAMES.length]}`;

    const company = {
      id: seed.id,
      name: seed.name,
      industry: seed.industry,
      plan: seed.plan,
      directorName,
      createdAt,
    };
    companies.push(company);

    const directorUid = `${seed.id}-dir`;
    users.push({
      uid: directorUid,
      name: directorName,
      email: seed.directorEmail ?? `direktor.${seed.id}@demo.uz`,
      password: seed.directorEmail ? 'demo123' : undefined,
      role: 'direktor',
      companyId: company.id,
      createdAt,
    });

    for (let i = 0; i < seed.employees; i += 1) {
      nameIndex += 1;
      const isDemoEmployee = seed.id === 'c-kafedra' && i === 0;
      users.push({
        uid: `${seed.id}-u${i + 1}`,
        name: isDemoEmployee
          ? 'Dilnoza Yusupova'
          : `${FIRST_NAMES[nameIndex % FIRST_NAMES.length]} ${LAST_NAMES[(nameIndex * 3) % LAST_NAMES.length]}`,
        email: isDemoEmployee ? 'xodim@demo.uz' : `xodim${i + 1}.${seed.id}@demo.uz`,
        password: isDemoEmployee ? 'demo123' : undefined,
        role: 'xodim',
        companyId: company.id,
        createdAt,
      });
    }

    for (let t = 0; t < 4; t += 1) {
      taskIndex += 1;
      const assigneeUid = t < seed.employees
        ? `${seed.id}-u${t + 1}`
        : directorUid;
      tasks.push({
        id: `t${taskIndex}`,
        companyId: company.id,
        title: `${TASK_TITLES[taskIndex % TASK_TITLES.length]} #${taskIndex}`,
        assigneeUid,
        status: TASK_STATUSES[taskIndex % TASK_STATUSES.length],
        points: ((taskIndex % 3) + 1) * 5,
        createdAt,
      });
    }
  });

  return { companies, users, tasks };
}

let memory = null;

export function ensureDemoData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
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
