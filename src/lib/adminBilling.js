// Admin: kompaniyalar va to'lovlar (bo'lim egasi: Mubina).
// DIQQAT: bu yerdagi tekshiruvlar himoya emas; admin huquqi firestore.rules da tekshirilishi shart.
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';
import { countMembers, extendPaidUntil, paymentAmount } from './tariff.js';

const LIST_LIMIT = 50;
export const REASON_MIN = 3;
export const REASON_MAX = 200;
const SEND_TIMEOUT_MS = 15000;
const ALREADY_REVIEWED = "Bu to'lov allaqachon ko'rib chiqilgan. Ro'yxatni yangilang.";

// Tasdiqlashda kompaniyaga yoziladigan qiymatlar. To'lov mos kelmasa xato.
export function buildApproval(company, payment, memberCount, now = new Date()) {
  const amount = paymentAmount(payment.people, payment.months, memberCount);
  if (payment.plan !== 'pro' || amount === null || amount !== payment.amount) {
    throw new Error("Summa yoki xodimlar soni mos emas (jamoa ko'paygan bo'lishi mumkin). To'lovni rad eting.");
  }
  const paidUntil = extendPaidUntil(company, payment, now);
  if (!paidUntil) throw new Error("Kompaniyaning muddati yoki o'rin soni noto'g'ri yozilgan.");
  return { plan: 'pro', seats: payment.people, paidUntil };
}

function reasonText(reason) {
  const value = String(reason ?? '').trim();
  if (value.length < REASON_MIN || value.length > REASON_MAX) {
    throw new Error(`Rad etish sababini yozing (${REASON_MIN}-${REASON_MAX} belgi).`);
  }
  return value;
}

const rows = (snap) => snap.docs.map((item) => ({ id: item.id, ...item.data() }));

// Saqlangan memberCount kamaytirib yozilgan bo'lishi mumkin: sanalgan son bilan kattasi olinadi.
function realCount(company, users) {
  return Math.max(company.memberCount ?? 0, countMembers(users));
}

function withMembers(companies, users) {
  return companies.map((company) => ({
    ...company,
    memberCount: realCount(company, users.filter((user) => user.companyId === company.id)),
  }));
}

// 'ab-1', 'AB 1' va 'AB1' bitta chek hisoblanadi.
const receiptKey = (receipt) => String(receipt ?? '').toUpperCase().replace(/[^\p{L}\p{N}]/gu, '');

function createdTime(payment) {
  const value = payment.createdAt;
  if (!value) return 0;
  const time = typeof value.toDate === 'function' ? value.toDate().getTime() : Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

// Eng yangi to'lov tepada.
const newestFirst = (list) => [...list].sort((a, b) => createdTime(b) - createdTime(a));

function markDuplicates(payments, extra = []) {
  const all = [...new Map([...payments, ...extra].map((item) => [item.id, item])).values()];
  return payments.map((payment) => ({
    ...payment,
    duplicate: all.some(
      (other) => other.id !== payment.id && other.status !== 'rejected' && receiptKey(other.receipt) === receiptKey(payment.receipt)
    ),
  }));
}

// payments o'qilmasa ham kompaniyalar ro'yxati va "To'xtatish" ishlashi kerak.
async function loadPayments() {
  const [recentSnap, pendingSnap] = await Promise.all([
    getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(LIST_LIMIT))),
    getDocs(query(collection(db, 'payments'), where('status', '==', 'pending'), limit(LIST_LIMIT))),
  ]);
  const payments = [...new Map([...rows(recentSnap), ...rows(pendingSnap)].map((item) => [item.id, item])).values()];
  // Eski takror chek 50 talikdan tashqarida qolmasligi uchun chek bo'yicha alohida so'raladi.
  // Matn bo'lmagan qiymat so'rovni buzib, hamma to'lovni yashirib qo'ymasin.
  const receipts = [...new Set(rows(pendingSnap).map((item) => item.receipt).filter((value) => typeof value === 'string' && value))];
  const same = await Promise.all(
    receipts.map((receipt) => getDocs(query(collection(db, 'payments'), where('receipt', '==', receipt), limit(10))))
  );
  return markDuplicates(newestFirst(payments), same.flatMap(rows));
}

export async function loadAdminCompanies() {
  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    return { companies: withMembers(data.companies, data.users), payments: markDuplicates(newestFirst(data.payments ?? [])) };
  }

  const [companiesSnap, usersSnap] = await Promise.all([
    getDocs(query(collection(db, 'companies'), limit(LIST_LIMIT))),
    // Xodimlarni sanash uchun limitsiz (data.js dagi loadOverview kabi).
    getDocs(collection(db, 'users')),
  ]);
  const companies = rows(companiesSnap);

  let payments = [];
  let paymentsError = false;
  try {
    payments = await loadPayments();
  } catch {
    paymentsError = true;
  }

  // Kutilayotgan to'lovi bor kompaniya 50 talikdan tashqarida qolsa ham ko'rinsin.
  const missing = [...new Set(payments.filter((item) => item.status === 'pending').map((item) => item.companyId))].filter(
    (id) => !companies.some((company) => company.id === id)
  );
  const extra = await Promise.all(missing.map((id) => getDoc(doc(db, 'companies', id))));
  extra.forEach((snap) => snap.exists() && companies.push({ id: snap.id, ...snap.data() }));

  return { companies: withMembers(companies, usersSnap.docs.map((item) => item.data())), payments, paymentsError };
}

function findPending(data, paymentId) {
  const payment = (data.payments ?? []).find((item) => item.id === paymentId);
  if (!payment || payment.status !== 'pending') throw new Error(ALREADY_REVIEWED);
  return payment;
}

export async function approvePayment(paymentId, adminId) {
  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    const payment = findPending(data, paymentId);
    const company = data.companies.find((item) => item.id === payment.companyId);
    if (!company) throw new Error('Kompaniya topilmadi.');
    const [{ memberCount }] = withMembers([company], data.users);
    Object.assign(company, buildApproval(company, payment, memberCount));
    Object.assign(payment, { status: 'approved', reviewedBy: adminId, reviewedAt: new Date().toISOString() });
    saveDemoData(data);
    return;
  }

  const paymentRef = doc(db, 'payments', paymentId);
  await runTransaction(db, async (transaction) => {
    const paymentSnap = await transaction.get(paymentRef);
    if (!paymentSnap.exists() || paymentSnap.data().status !== 'pending') throw new Error(ALREADY_REVIEWED);
    const payment = paymentSnap.data();
    const companyRef = doc(db, 'companies', payment.companyId);
    const companySnap = await transaction.get(companyRef);
    if (!companySnap.exists()) throw new Error('Kompaniya topilmadi.');
    const company = companySnap.data();

    const usersSnap = await getDocs(query(collection(db, 'users'), where('companyId', '==', payment.companyId)));
    const memberCount = realCount(company, usersSnap.docs.map((item) => item.data()));

    const next = buildApproval(company, payment, memberCount);
    transaction.update(companyRef, { ...next, paidUntil: Timestamp.fromDate(new Date(next.paidUntil)) });
    transaction.update(paymentRef, { status: 'approved', reviewedBy: adminId, reviewedAt: serverTimestamp() });
  });
}

export async function rejectPayment(paymentId, adminId, reason) {
  const rejectReason = reasonText(reason);

  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    Object.assign(findPending(data, paymentId), {
      status: 'rejected',
      rejectReason,
      reviewedBy: adminId,
      reviewedAt: new Date().toISOString(),
    });
    saveDemoData(data);
    return;
  }

  const paymentRef = doc(db, 'payments', paymentId);
  await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(paymentRef);
    if (!snap.exists() || snap.data().status !== 'pending') throw new Error(ALREADY_REVIEWED);
    transaction.update(paymentRef, { status: 'rejected', rejectReason, reviewedBy: adminId, reviewedAt: serverTimestamp() });
  });
}

export async function setCompanyActive(companyId, active) {
  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    const company = data.companies.find((item) => item.id === companyId);
    if (!company) throw new Error('Kompaniya topilmadi.');
    company.active = active;
    saveDemoData(data);
    return;
  }
  // Internet uzilsa updateDoc javobsiz kutib qoladi va tugmalar qotadi.
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Internet sekin. Biroz kutib, ro'yxatni yangilang.")), SEND_TIMEOUT_MS);
  });
  try {
    await Promise.race([updateDoc(doc(db, 'companies', companyId), { active }), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
