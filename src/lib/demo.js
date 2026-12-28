// Firebase sozlanmagan paytda ishlatiladigan demo ma'lumotlar (localStorage).
// Kompaniyalar, foydalanuvchilar, vazifalar, shablonlar, ish vaqti, maqsadlar,
// e'lonlar, jurnal, ball qoidalari, to'lovlar va taklif kodlari namunasi.

export const STORAGE_KEY = 'wordkontrol:demo:v3';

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

const JOB_TITLES = [
  'Frontend dasturchi', 'Backend dasturchi', 'Dizayner', 'Kontent menejer',
  'SMM mutaxassis', 'QA tester', 'Loyiha menejeri', 'Analitik', 'Marketolog',
  'Support mutaxassisi',
];

const COMPANY_SEEDS = [
  { id: 'c-bahor', name: 'Kafe Bahor', industry: 'Oziq-ovqat', plan: 'pro', employees: 9, seats: 12,
    jobs: ['Oshpaz', 'Ofitsiant', 'Omborchi', 'Kassir', 'Barista'],
    tasks: ['Menyu narxini yangilash', 'Yangi stollarni joylash', 'Instagram uchun 5 ta rasm', 'Ombor hisobi'],
    directorName: 'Muzaffar Karimov', directorEmail: 'direktor@demo.uz', createdAt: '2026-11-04' },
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

const TASK_STATUSES = ['done', 'work', 'new', 'check', 'back'];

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

const GOAL_SEEDS = [
  { id: 'g-1', companyId: 'c-bahor', title: 'Yangi menyuni ishga tushirish', ownerId: 'c-bahor-u1', ownerName: 'Dilnoza Yusupova', deadline: '2027-01-10', createdAt: '2026-12-18T09:00:00.000Z' },
  { id: 'g-2', companyId: 'c-bahor', title: 'Yangi yil bezagi', ownerId: 'c-bahor-u2', ownerName: 'Sardor Ergashev', deadline: '2027-01-15', createdAt: '2026-12-19T09:00:00.000Z' },
];

const ANNOUNCEMENT_SEEDS = [
  {
    id: 'an-1',
    title: "To'lov sinov rejimida ishlaydi",
    body: "Hozircha haqiqiy pul olinmaydi, karta raqami so'ralmaydi. Admin to'lovni tasdiqlagach obuna muddati uzayadi.",
    pinned: true,
    createdBy: 'Muzaffar',
    createdAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'an-2',
    title: "Yangi vazifa shablonlari qo'shildi",
    body: "Shablonlar bo'limida 6 ta tayyor shablon bor. Doskada vazifa yaratishda ulardan foydalaning.",
    pinned: false,
    createdBy: 'Muzaffar',
    createdAt: '2026-12-22T10:00:00.000Z',
  },
];

export const DEMO_ACCOUNTS = [
  { role: 'admin', email: 'admin@wordkontrol.uz', password: 'admin123' },
  { role: 'direktor', email: 'direktor@demo.uz', password: 'demo123' },
  { role: 'rahbar', email: 'rahbar@demo.uz', password: 'demo123' },
  { role: 'xodim', email: 'xodim@demo.uz', password: 'demo123' },
];

function addDays(iso, days) {
  return new Date(new Date(iso).getTime() + days * 24 * 60 * 60 * 1000).toISOString();
}

function buildDemoData() {
  const companies = [];
  const users = [];
  const tasks = [];
  const timeEntries = [];
  const pointHistory = [];
  const thanks = [];
  const journals = [];

  users.push({
    uid: 'u-admin',
    name: 'Muzaffar',
    email: 'admin@wordkontrol.uz',
    password: 'admin123',
    role: 'admin',
    companyId: null,
    blocked: false,
    createdAt: '2026-11-01',
  });

  let nameIndex = 0;
  let taskIndex = 0;
  let entryIndex = 0;

  COMPANY_SEEDS.forEach((seed, companyIndex) => {
    const baseTime = new Date(`${seed.createdAt}T09:00:00Z`).getTime() + companyIndex * 37 * 60 * 1000;
    const createdAt = new Date(baseTime).toISOString();
    const directorName = seed.directorName ?? `${FIRST_NAMES[companyIndex % FIRST_NAMES.length]} ${LAST_NAMES[companyIndex % LAST_NAMES.length]}`;
    const directorUid = `${seed.id}-dir`;

    const memberCount = seed.employees + 1;
    const company = {
      id: seed.id,
      name: seed.name,
      industry: seed.industry,
      plan: seed.plan,
      directorName,
      ownerUid: directorUid,
      // Mubina (tarif) modeli: Pro uchun to'langan o'rinlar va muddat
      seats: seed.plan === 'pro' ? seed.seats ?? memberCount : null,
      paidUntil: seed.plan === 'pro' ? '2027-01-20T23:59:59.999+05:00' : null,
      active: true,
      memberCount,
      createdAt,
    };
    companies.push(company);

    users.push({
      uid: directorUid,
      name: directorName,
      email: seed.directorEmail ?? `direktor.${seed.id}@demo.uz`,
      password: seed.directorEmail ? 'demo123' : undefined,
      role: 'direktor',
      companyId: company.id,
      jobTitle: 'Direktor',
      blocked: false,
      createdAt,
    });

    for (let i = 0; i < seed.employees; i += 1) {
      nameIndex += 1;
      const isDemoEmployee = seed.id === 'c-bahor' && i === 0;
      const isDemoLead = seed.id === 'c-bahor' && i === 1;
      users.push({
        uid: `${seed.id}-u${i + 1}`,
        name: isDemoEmployee
          ? 'Dilnoza Yusupova'
          : `${FIRST_NAMES[nameIndex % FIRST_NAMES.length]} ${LAST_NAMES[(nameIndex * 3) % LAST_NAMES.length]}`,
        email: isDemoEmployee ? 'xodim@demo.uz' : isDemoLead ? 'rahbar@demo.uz' : `xodim${i + 1}.${seed.id}@demo.uz`,
        password: isDemoEmployee || isDemoLead ? 'demo123' : undefined,
        role: isDemoLead ? 'rahbar' : 'xodim',
        companyId: company.id,
        jobTitle: isDemoLead ? 'Smena rahbari' : seed.jobs ? seed.jobs[i % seed.jobs.length] : JOB_TITLES[nameIndex % JOB_TITLES.length],
        blocked: false,
        createdAt,
      });
    }

    // Vazifalar: 4 tadan (har xil holatda)
    for (let t = 0; t < 4; t += 1) {
      taskIndex += 1;
      const assigneeUid = t < seed.employees ? `${seed.id}-u${t + 1}` : directorUid;
      const status = TASK_STATUSES[taskIndex % TASK_STATUSES.length];
      const dueDate = addDays(createdAt, 7 + (taskIndex % 5));
      const completedAt = status === 'done' ? addDays(createdAt, 1 + (taskIndex % 2)) : null;
      const baseTitle = seed.tasks?.[t] ?? TASK_TITLES[taskIndex % TASK_TITLES.length];
      const title = seed.tasks ? baseTitle : `${baseTitle} #${taskIndex}`;
      const points = [5, 10, 20][taskIndex % 3];

      tasks.push({
        id: `t${taskIndex}`,
        companyId: company.id,
        title,
        description: `${seed.name} jamoasi uchun vazifa: ${baseTitle.toLowerCase()}.`,
        assigneeUid,
        status,
        points,
        dueDate,
        createdAt,
        updatedAt: completedAt ?? createdAt,
        completedAt,
        ...(status === 'check' || status === 'done' ? { submitNote: 'Tayyor, tekshirib bering.', submitLink: '', submittedAt: addDays(createdAt, 1) } : {}),
        ...(status === 'back' ? { submitNote: 'Tayyor.', submitLink: '', backReason: "To'liq emas, yana bir bor tekshirib chiqing." } : {}),
      });

      if (status === 'done') {
        const bonus = 2;
        pointHistory.push({
          id: `task-t${taskIndex}`,
          companyId: company.id,
          uid: assigneeUid,
          points: points + bonus,
          basePoints: points,
          bonus,
          reason: `Vazifa qabul qilindi: ${title}`,
          taskId: `t${taskIndex}`,
          createdAt: completedAt,
        });
      }
    }

    // Ish vaqti yozuvlari: har kompaniyada 2 ta
    for (let e = 0; e < 2; e += 1) {
      entryIndex += 1;
      const employeeUid = e < seed.employees ? `${seed.id}-u${e + 1}` : directorUid;
      const taskId = tasks[tasks.length - 4 + e]?.id ?? null;
      const startedAt = addDays(createdAt, 20 + e);
      const seconds = 3600 + (entryIndex % 4) * 900;
      timeEntries.push({
        id: `te-${entryIndex}`,
        uid: employeeUid,
        companyId: company.id,
        taskId,
        startedAt,
        endedAt: new Date(new Date(startedAt).getTime() + seconds * 1000).toISOString(),
        seconds,
      });
    }
  });

  // Kafe Bahor vazifalarini maqsadlarga bog'lash (maqsad foizi hisoblanishi uchun)
  const bahorTasks = tasks.filter((item) => item.companyId === 'c-bahor');
  [0, 1, 2, 3].forEach((index) => {
    if (bahorTasks[index]) bahorTasks[index].goalId = index < 2 ? 'g-1' : 'g-2';
  });

  // O'zaro rahmat va jurnal yozuvlari (Kafe Bahor)
  thanks.push({
    id: 'th-1',
    companyId: 'c-bahor',
    fromUid: 'c-bahor-u2',
    toUid: 'c-bahor-u1',
    message: "Rasmlar zo'r chiqdi, rahmat!",
    createdAt: '2026-12-22T11:00:00.000Z',
  });
  thanks.push({
    id: 'th-2',
    companyId: 'c-bahor',
    fromUid: 'c-bahor-dir',
    toUid: 'c-bahor-u1',
    message: "Mijozlar xizmatingizdan juda xursand.",
    createdAt: '2026-12-23T15:30:00.000Z',
  });

  journals.push({
    id: 'jr-1',
    companyId: 'c-bahor',
    actorUid: 'c-bahor-dir',
    actorName: 'Muzaffar Karimov',
    action: 'company_opened',
    detail: 'Kafe Bahor kompaniyasi ochildi',
    createdAt: '2026-11-04T09:00:00.000Z',
  });
  journals.push({
    id: 'jr-2',
    companyId: 'c-bahor',
    actorUid: 'c-bahor-u1',
    actorName: 'Dilnoza Yusupova',
    action: 'task_done',
    detail: 'Vazifa qabul qilindi',
    createdAt: '2026-12-23T15:00:00.000Z',
  });

  const payments = [
    {
      id: 'pay-1',
      companyId: 'c-bahor',
      plan: 'pro',
      months: 1,
      people: 10,
      amount: 150000,
      receipt: 'KAF-001',
      status: 'approved',
      createdAt: '2026-12-01T10:00:00.000Z',
      reviewedBy: 'u-admin',
      reviewedAt: '2026-12-01T10:05:00.000Z',
    },
    {
      id: 'pay-2',
      companyId: 'c-silkroad',
      plan: 'pro',
      months: 1,
      people: 13,
      amount: 195000,
      receipt: 'SR-001',
      status: 'approved',
      createdAt: '2026-12-05T10:00:00.000Z',
      reviewedBy: 'u-admin',
      reviewedAt: '2026-12-05T10:10:00.000Z',
    },
  ];

  return {
    companies,
    users,
    tasks,
    templates: TEMPLATE_SEEDS.map((item) => ({ ...item })),
    timeEntries,
    goals: GOAL_SEEDS.map((item) => ({ ...item })),
    announcements: ANNOUNCEMENT_SEEDS.map((item) => ({ ...item })),
    journals,
    pointRules: POINT_RULE_SEEDS.map((item) => ({ ...item })),
    pointHistory,
    thanks,
    payments,
    inviteCodes: [
      { id: 'BAHOR2026', companyId: 'c-bahor', createdBy: 'c-bahor-dir', createdAt: '2026-12-01T09:00:00.000Z' },
    ],
  };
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
