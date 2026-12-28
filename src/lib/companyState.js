// Kompaniyaning joriy tarif holati (Mubina tariff.js asosida).
// Obuna muddati, limit va "faqat ko'rish" rejimini tekshirish uchun.

import { getDocItem, listDocs } from './store.js';
import { countMembers, getTariffState } from './tariff.js';

export async function getCompanyState(companyId) {
  if (!companyId) return null;
  const company = await getDocItem('companies', companyId);
  if (!company) return null;
  const users = await listDocs(
    'users',
    (item) => item.companyId === companyId && item.role !== 'admin'
  );
  const memberCount = Math.max(company.memberCount ?? 0, countMembers(users));
  const state = getTariffState({ ...company, memberCount });
  return { company: { ...company, memberCount }, state, memberCount };
}

// Yangi xodim qo'shish yoki vazifa yaratishdan oldin tekshiriladi.
export async function assertCanAddMember(companyId) {
  const current = await getCompanyState(companyId);
  if (!current) throw new Error('Kompaniya topilmadi.');
  const { state } = current;
  if (state.reason === 'stopped') {
    throw new Error("Kompaniya to'xtatilgan. Yangi xodim qo'shib bo'lmaydi.");
  }
  if (state.reason === 'expired') {
    throw new Error("Obuna muddati tugagan. Yangi xodim uchun Pro tarifni uzaytiring.");
  }
  if (!state.canAddMember) {
    throw new Error(
      state.plan === 'pro'
        ? "To'langan o'rinlar tugadi. Obunani uzaytirib, o'rin qo'shing."
        : "Bepul tarifda 5 kishigacha. 6-xodim uchun Pro tarif kerak."
    );
  }
  return current;
}

export async function assertCanAddTask(companyId) {
  const current = await getCompanyState(companyId);
  if (!current) throw new Error('Kompaniya topilmadi.');
  if (current.state.readOnly) {
    throw new Error(
      "Kompaniya hozir faqat ko'rish rejimida (obuna muddati tugagan yoki limit oshgan). Yangi vazifa qo'shib bo'lmaydi."
    );
  }
  return current;
}
