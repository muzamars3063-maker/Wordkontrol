// Kompaniya a'zolarini qo'shish, o'chirish va bloklash.
// A'zo hujjati va kompaniyadagi memberCount doim bitta amalda yoziladi:
// firestore.rules tarif chegarasini (6-odam) shu son orqali tekshiradi.
import { doc, increment, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';
import { notify } from './store.js';

function changeDemo(mutate) {
  const data = ensureDemoData();
  mutate(data);
  saveDemoData(data);
  notify('users');
  notify('companies');
}

function shiftDemoCount(data, companyId, delta) {
  const company = data.companies.find((item) => item.id === companyId);
  if (company) company.memberCount = Math.max(0, (company.memberCount ?? 0) + delta);
}

export async function addMember(uid, profile) {
  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), profile);
    batch.update(doc(db, 'companies', profile.companyId), {
      memberCount: increment(1),
      lastMemberUid: uid,
    });
    await batch.commit();
    return;
  }
  changeDemo((data) => {
    data.users.push({ uid, ...profile });
    shiftDemoCount(data, profile.companyId, 1);
  });
}

export async function removeMember(member) {
  // Bloklangan odam sanalmaydi, shuning uchun son qayta kamaymaydi.
  const counted = Boolean(member.companyId) && !member.blocked;
  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', member.uid));
    if (counted) {
      batch.update(doc(db, 'companies', member.companyId), {
        memberCount: increment(-1),
        lastMemberUid: member.uid,
      });
    }
    await batch.commit();
    return;
  }
  changeDemo((data) => {
    data.users = data.users.filter((item) => item.uid !== member.uid);
    if (counted) shiftDemoCount(data, member.companyId, -1);
  });
}

// Faqat admin.
export async function setMemberBlocked(member, blocked) {
  if (Boolean(member.blocked) === blocked) return;
  const delta = blocked ? -1 : 1;
  if (isFirebaseConfigured) {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', member.uid), { blocked });
    if (member.companyId) {
      batch.update(doc(db, 'companies', member.companyId), { memberCount: increment(delta) });
    }
    await batch.commit();
    return;
  }
  changeDemo((data) => {
    const target = data.users.find((item) => item.uid === member.uid);
    if (!target) throw new Error('Foydalanuvchi topilmadi.');
    target.blocked = blocked;
    shiftDemoCount(data, member.companyId, delta);
  });
}
