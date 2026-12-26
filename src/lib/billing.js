// Obuna ma'lumotlari (bo'lim egasi: Mubina). Sahifalar bazaga faqat shu fayl orqali murojaat qiladi.
// DIQQAT: bu yerdagi tekshiruvlar himoya emas; payments uchun qoidalar firestore.rules da bo'lishi shart.
import { addDoc, collection, doc, getDoc, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';
import { countMembers, paymentAmount } from './tariff.js';

const LIST_LIMIT = 50;
export const RECEIPT_MAX_LENGTH = 40;
// Karta raqamiga o'xshash qiymat: matn ichida ketma-ket 16+ raqam (orasida bo'shliq, nuqta, chiziqcha bo'lishi mumkin).
const CARD_LIKE = /(?:\d[\s./\\_-]*){16,}/;
const SEND_TIMEOUT_MS = 15000;

// Chek raqamidagi xato matni; to'g'ri bo'lsa null.
export function receiptError(receipt) {
  const value = String(receipt ?? '').trim();
  if (!value) return 'Chek raqamini yozing.';
  if (value.length > RECEIPT_MAX_LENGTH) return `Chek raqami ${RECEIPT_MAX_LENGTH} belgidan oshmasin.`;
  if (!/[\p{L}\p{N}]/u.test(value)) return "Chek raqamida harf yoki raqam bo'lsin.";
  if (CARD_LIKE.test(value)) return 'Karta raqamini yozmang, faqat chek raqami kerak.';
  return null;
}

function createdTime(payment) {
  const value = payment.createdAt;
  if (!value) return 0;
  const time = typeof value.toDate === 'function' ? value.toDate().getTime() : Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

const newestFirst = (a, b) => createdTime(b) - createdTime(a);

// { company: {..., memberCount}, payments } yoki kompaniya topilmasa null.
export async function loadBilling(companyId) {
  if (!companyId) return null;

  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    const company = data.companies.find((item) => item.id === companyId);
    if (!company) return null;
    // Admin bilan bir xil qoida: saqlangan va sanalgan sonning kattasi.
    const counted = countMembers(data.users.filter((user) => user.companyId === companyId));
    const memberCount = Math.max(company.memberCount ?? 0, counted);
    const payments = (data.payments ?? []).filter((item) => item.companyId === companyId).sort(newestFirst);
    return { company: { ...company, memberCount }, payments };
  }

  const companySnap = await getDoc(doc(db, 'companies', companyId));
  if (!companySnap.exists()) return null;
  const company = companySnap.data();

  // Sanash uchun so'rov limitsiz: limit(50) qo'yilsa son noto'g'ri chiqadi.
  const usersSnap = await getDocs(query(collection(db, 'users'), where('companyId', '==', companyId)));
  const memberCount = Math.max(company.memberCount ?? 0, countMembers(usersSnap.docs.map((item) => item.data())));

  // payments uchun qoida hali yo'q bo'lsa, sahifaning qolgan qismi baribir ochiladi.
  let payments = [];
  let paymentsError = false;
  try {
    const own = where('companyId', '==', companyId);
    // Kutilayotgan to'lov alohida so'raladi: 50 talik ro'yxatdan tushib qolmasin.
    const [list, waiting] = await Promise.all([
      getDocs(query(collection(db, 'payments'), own, limit(LIST_LIMIT))),
      getDocs(query(collection(db, 'payments'), own, where('status', '==', 'pending'), limit(1))),
    ]);
    const byId = new Map([...list.docs, ...waiting.docs].map((item) => [item.id, { id: item.id, ...item.data() }]));
    payments = [...byId.values()].sort(newestFirst);
  } catch {
    paymentsError = true;
  }

  return { company: { ...company, memberCount }, payments, paymentsError };
}

const PENDING_MESSAGE = "Oldingi to'lov hali tasdiqlanmagan.";
const SEND_FAILED = "To'lov yuborilmadi. Internetni tekshirib, qayta urinib ko'ring.";
const SEND_SLOW = "Internet sekin. Sahifani yopmang: biroz kutib, to'lovlar tarixini tekshiring.";
// Shu oynada bir vaqtda ikkinchi so'rov ketmasligi uchun.
const inFlight = new Set();

// To'lov so'rovini "kutilmoqda" holatida yuboradi. Summa shu yerda qayta hisoblanadi.
export async function submitPayment(companyId, payment) {
  if (inFlight.has(companyId)) throw new Error("To'lov yuborilmoqda, biroz kuting.");
  inFlight.add(companyId);
  try {
    await sendPayment(companyId, payment);
  } finally {
    inFlight.delete(companyId);
  }
}

async function sendPayment(companyId, { months, people, receipt }) {
  const problem = receiptError(receipt);
  if (problem) throw new Error(problem);

  let current;
  try {
    current = await loadBilling(companyId);
  } catch {
    throw new Error(SEND_FAILED);
  }
  if (!current) throw new Error('Kompaniya topilmadi.');
  if (current.company.active === false) throw new Error("Kompaniya to'xtatilgan: to'lov yuborib bo'lmaydi.");
  // Tarix o'qilmasa, kutilayotgan to'lov bor-yo'qligi noma'lum: yubormaymiz.
  if (current.paymentsError) throw new Error(SEND_FAILED);
  if (current.payments.some((item) => item.status === 'pending')) {
    throw new Error(PENDING_MESSAGE);
  }

  const amount = paymentAmount(people, months, current.company.memberCount);
  if (amount === null) throw new Error("Xodimlar soni yoki oy noto'g'ri.");

  const payment = {
    companyId,
    plan: 'pro',
    months,
    people,
    amount,
    receipt: receipt.trim(),
    status: 'pending',
  };

  if (!isFirebaseConfigured) {
    const data = ensureDemoData();
    // Boshqa oyna yozib ulgurgan bo'lishi mumkin: yozishdan oldin qayta tekshiriladi.
    if ((data.payments ?? []).some((item) => item.companyId === companyId && item.status === 'pending')) {
      throw new Error(PENDING_MESSAGE);
    }
    data.payments = [...(data.payments ?? []), { ...payment, id: `p-${Date.now().toString(36)}`, createdAt: new Date().toISOString() }];
    saveDemoData(data);
    return;
  }

  // Internet uzilsa addDoc javobsiz kutib qoladi, shuning uchun vaqt chegarasi bor.
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(SEND_SLOW)), SEND_TIMEOUT_MS);
  });
  try {
    await Promise.race([addDoc(collection(db, 'payments'), { ...payment, createdAt: serverTimestamp() }), timeout]);
  } catch (error) {
    throw new Error(error.message === SEND_SLOW ? SEND_SLOW : SEND_FAILED);
  } finally {
    clearTimeout(timer);
  }
}
