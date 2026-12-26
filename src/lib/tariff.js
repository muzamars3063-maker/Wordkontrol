// Tarif hisobi va cheklovlari (bo'lim egasi: Mubina).
// Sof funksiyalar: bazaga murojaat qilmaydi.
// DIQQAT: bu yerdagi tekshiruv faqat ekran uchun. Haqiqiy himoya firestore.rules da bo'lishi shart.
import { FREE_EMPLOYEE_LIMIT, PRO_PRICE_PER_EMPLOYEE } from './data.js';

export const MIN_PRO_PEOPLE = FREE_EMPLOYEE_LIMIT + 1;
export const MAX_PAYMENT_MONTHS = 12;
export const MAX_PAYMENT_PEOPLE = 500;

function isWholeNumber(value, min, max = Number.MAX_SAFE_INTEGER) {
  return Number.isInteger(value) && value >= min && value <= max;
}

// Muddat barcha qurilmada Toshkent vaqti (UTC+5) bo'yicha hisoblanadi.
const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

// ISO matn, Date yoki Firestore Timestamp -> Date. Yaroqsiz bo'lsa null.
// Faqat sana berilsa ('2027-01-20'), Toshkent bo'yicha o'sha kunning oxiri olinadi.
export function toDate(value) {
  if (!value) return null;
  const isDayOnly = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const source = isDayOnly ? `${value}T23:59:59.999+05:00` : value;
  const date = typeof source.toDate === 'function' ? source.toDate() : new Date(source);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Oylik narx. Noto'g'ri son berilsa null.
export function monthlyPrice(people) {
  if (!isWholeNumber(people, 0, MAX_PAYMENT_PEOPLE)) return null;
  return people <= FREE_EMPLOYEE_LIMIT ? 0 : people * PRO_PRICE_PER_EMPLOYEE;
}

// Faol (bloklanmagan) a'zolar soni. users faqat bitta kompaniyaniki bo'lishi kerak.
export function countMembers(users) {
  return users.filter((user) => !user.blocked).length;
}

// To'lov summasi. Kamida 6 kishi va jamoadagi odamdan kam emas, 1-12 oy; aks holda null.
export function paymentAmount(people, months, memberCount = 0) {
  if (!isWholeNumber(memberCount, 0)) return null;
  if (!isWholeNumber(people, Math.max(MIN_PRO_PEOPLE, memberCount), MAX_PAYMENT_PEOPLE)) return null;
  if (!isWholeNumber(months, 1, MAX_PAYMENT_MONTHS)) return null;
  return monthlyPrice(people) * months;
}

// Tasdiqlangan to'lovdan keyingi muddat (ISO matn).
// company: { plan, paidUntil, seats }, payment: { months, people }.
// Muddat tugamagan bo'lsa, `months` oy eski muddat ustiga qo'shiladi. O'rin soni ko'paysa,
// qolgan vaqt avval mutanosib qisqaradi (6 o'rinli 120 kun = 12 o'rinli 60 kun).
// Ma'lumot yaroqsiz bo'lsa null (to'langan kunlar yo'qolib yoki ko'payib ketmasin).
export function extendPaidUntil(company, payment, now = new Date()) {
  // Muddat faqat Pro kompaniyada hisobga olinadi: ro'yxatdan o'tishda yozib yuborilgan
  // soxta paidUntil yangi to'lovga qo'shilib ketmasin.
  const { paidUntil, seats } = company?.plan === 'pro' ? company : {};
  const { months, people } = payment ?? {};
  if (!isWholeNumber(months, 1, MAX_PAYMENT_MONTHS)) return null;
  if (!isWholeNumber(people, MIN_PRO_PEOPLE, MAX_PAYMENT_PEOPLE)) return null;

  const current = toDate(paidUntil);
  if (paidUntil && !current) return null;

  let base = now;
  if (current && current > now) {
    if (!isWholeNumber(seats, 1)) return null;
    const ratio = Math.min(1, seats / people);
    base = new Date(now.getTime() + (current.getTime() - now.getTime()) * ratio);
  }

  // UTC metodlari bilan Toshkent kalendarida hisoblash uchun vaqt suriladi.
  const result = new Date(base.getTime() + TASHKENT_OFFSET_MS);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  // 31-yanvar + 1 oy = 28-fevral (martga o'tib ketmaydi).
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  result.setUTCHours(23, 59, 59, 999);
  return new Date(result.getTime() - TASHKENT_OFFSET_MS).toISOString();
}

// Kompaniyaning hozirgi holati.
// company: { plan, seats, memberCount, paidUntil, active }
// memberCount ga direktor va mehmon kiradi, bloklangan kirmaydi.
// reason: null | 'stopped' | 'expired' | 'over-limit' | 'over-seats' | 'unknown'
export function getTariffState(company, now = new Date()) {
  const members = company?.memberCount;

  // Ma'lumot yetarli bo'lmasa hech narsa qo'shishga ruxsat berilmaydi.
  if (!isWholeNumber(members, 0)) return buildState('free', 0, 0, 'unknown');

  const paidUntil = toDate(company.paidUntil);
  const isPaid = company.plan === 'pro' && paidUntil !== null && paidUntil >= now;
  const plan = isPaid ? 'pro' : 'free';
  const paidSeats = isWholeNumber(company.seats, 0) ? company.seats : 0;
  // Pro hech qachon bepuldan kam joy bermaydi.
  const limit = isPaid ? Math.max(paidSeats, FREE_EMPLOYEE_LIMIT) : FREE_EMPLOYEE_LIMIT;

  if (company.active === false) return buildState(plan, limit, members, 'stopped');

  // Joydan ko'p odam bo'lsa faqat ko'rish. Sababi ekranda har xil ko'rsatiladi.
  if (members > limit) {
    const overReason = company.plan === 'pro' ? 'expired' : 'over-limit';
    return buildState(plan, limit, members, isPaid ? 'over-seats' : overReason);
  }

  return buildState(plan, limit, members, null);
}

function buildState(plan, limit, members, reason) {
  const readOnly = reason !== null;
  return {
    plan,
    limit,
    reason,
    readOnly,
    canAddMember: !readOnly && members < limit,
    canAddTask: !readOnly,
  };
}
