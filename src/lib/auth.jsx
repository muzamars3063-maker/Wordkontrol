import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getApps, initializeApp as initializeFirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword as createAuthUser,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { collection, doc, getDoc, writeBatch } from 'firebase/firestore';
import { auth, db, firebaseConfig, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';
import { assertCanAddMember } from './companyState.js';
import { addMember } from './members.js';
import { setStoreScope } from './store.js';
import { cleanEmail as normalizeEmail } from './email.js';
import { ROLE_LABELS, homeForRole } from './roles.js';

export { ROLE_LABELS, homeForRole };

const AuthContext = createContext(null);

const SESSION_KEY = 'wordkontrol:session';

export const FREE_PEOPLE_LIMIT = 5;

const BLOCKED_MESSAGE = 'Akkauntingiz bloklangan. Administratorga murojaat qiling.';

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Email yoki parol xato.',
  'auth/invalid-login-credentials': 'Email yoki parol xato.',
  'auth/invalid-email': "Email noto'g'ri yozilgan.",
  'auth/email-already-in-use': "Bu email allaqachon ro'yxatdan o'tgan.",
  'auth/weak-password': "Parol kamida 6 belgidan iborat bo'lsin.",
  'auth/user-not-found': 'Bunday foydalanuvchi topilmadi.',
  'auth/wrong-password': 'Parol xato.',
  'auth/too-many-requests': "Juda ko'p urinish. Birozdan so'ng qayta urinib ko'ring.",
  'auth/network-request-failed': 'Tarmoq xatosi. Internetni tekshiring.',
  'auth/missing-email': 'Emailni kiriting.',
  'permission-denied': "Ruxsat yo'q yoki kompaniyada joy tugagan.",
};

function toMessage(error) {
  if (error?.code && AUTH_ERRORS[error.code]) return AUTH_ERRORS[error.code];
  return error?.message || "Xatolik yuz berdi. Qayta urinib ko'ring.";
}

function demoProfile(user, companies) {
  const company = user.companyId
    ? companies.find((item) => item.id === user.companyId)
    : null;

  return {
    uid: user.uid,
    name: user.name,
    email: user.email,
    role: user.role,
    companyId: user.companyId ?? null,
    companyName: company?.name ?? null,
    jobTitle: user.jobTitle ?? null,
    blocked: Boolean(user.blocked),
  };
}

async function loadFirebaseProfile(fbUser) {
  const snap = await getDoc(doc(db, 'users', fbUser.uid));
  if (!snap.exists()) return null;

  const data = snap.data();
  let companyName = null;

  if (data.companyId) {
    const companySnap = await getDoc(doc(db, 'companies', data.companyId));
    if (companySnap.exists()) companyName = companySnap.data().name ?? null;
  }

  return {
    uid: fbUser.uid,
    name: data.name ?? fbUser.displayName ?? '',
    email: data.email ?? fbUser.email ?? '',
    role: data.role ?? 'xodim',
    companyId: data.companyId ?? null,
    companyName,
    jobTitle: data.jobTitle ?? null,
    blocked: Boolean(data.blocked),
  };
}

// Kompaniyadagi odamlar soni: direktor, xodimlar va mehmonlar (admin va bloklanganlar kirmaydi).
export function companyPeopleCount(users, companyId) {
  return users.filter((item) => item.companyId === companyId && item.role !== 'admin' && !item.blocked).length;
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);
  // Ro'yxatdan o'tish paytida profil hali yozilmagan: kuzatuvchi foydalanuvchini chiqarib yubormasin.
  const signingUp = useRef(false);
  const setUser = useCallback((profile) => {
    setStoreScope(profile);
    setUserState(profile);
  }, []);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (signingUp.current) return;
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          const profile = await loadFirebaseProfile(fbUser);
          setUser(profile && !profile.blocked ? profile : null);
        } catch {
          setUser(null);
        } finally {
          setLoading(false);
        }
      });
      return unsubscribe;
    }

    const data = ensureDemoData();
    let uid = null;
    try {
      uid = localStorage.getItem(SESSION_KEY);
    } catch {
      uid = null;
    }
    const sessionUser = uid ? data.users.find((item) => item.uid === uid) : null;
    const allowed = sessionUser && !sessionUser.blocked;
    setUser(allowed ? demoProfile(sessionUser, data.companies) : null);
    setLoading(false);
    return undefined;
  }, [setUser]);

  const value = useMemo(() => {
    async function login(email, password) {
      const cleanEmail = normalizeEmail(email);

      if (isFirebaseConfigured) {
        try {
          const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
          const profile = await loadFirebaseProfile(cred.user);
          if (profile?.blocked) {
            await signOut(auth);
            throw new Error(BLOCKED_MESSAGE);
          }
          setUser(profile);
          return profile;
        } catch (error) {
          throw new Error(toMessage(error));
        }
      }

      // Demo: nusxalashda qo'shilib qolgan bo'sh joy va sayt nomi o'zgarishidan oldingi email ham o'tadi.
      const demoEmail = cleanEmail === 'admin@birga.uz' ? 'admin@wordkontrol.uz' : cleanEmail;
      const demoPassword = password.trim();
      const data = ensureDemoData();
      const found = data.users.find(
        (item) => item.email.toLowerCase() === demoEmail && item.password && item.password.trim() === demoPassword
      );
      if (!found) throw new Error('Email yoki parol xato.');
      if (found.blocked) throw new Error(BLOCKED_MESSAGE);

      try {
        localStorage.setItem(SESSION_KEY, found.uid);
      } catch {
        // xotiradagi sessiya saqlanmasa ham holat o'rnatiladi
      }
      const profile = demoProfile(found, data.companies);
      setUser(profile);
      return profile;
    }

    async function signupCompany({ companyName, industry, directorName, email, password }) {
      const cleanEmail = normalizeEmail(email);

      if (isFirebaseConfigured) {
        signingUp.current = true;
        let created = null;
        try {
          const cred = await createAuthUser(auth, cleanEmail, password);
          created = cred.user;
          await updateProfile(cred.user, { displayName: directorName });
          // Kompaniya va direktor profili bitta amalda: yarim ochilgan kompaniya qolmaydi.
          const companyRef = doc(collection(db, 'companies'));
          const batch = writeBatch(db);
          batch.set(companyRef, {
            name: companyName,
            industry,
            directorName,
            email: cleanEmail,
            ownerUid: cred.user.uid,
            plan: 'free',
            seats: null,
            paidUntil: null,
            active: true,
            memberCount: 1,
            createdAt: new Date().toISOString(),
          });
          batch.set(doc(db, 'users', cred.user.uid), {
            name: directorName,
            email: cleanEmail,
            role: 'direktor',
            companyId: companyRef.id,
            blocked: false,
            createdAt: new Date().toISOString(),
          });
          await batch.commit();
          const profile = {
            uid: cred.user.uid,
            name: directorName,
            email: cleanEmail,
            role: 'direktor',
            companyId: companyRef.id,
            companyName,
            blocked: false,
          };
          setUser(profile);
          return profile;
        } catch (error) {
          // Profilsiz hisob qolib, email band bo'lib qolmasin.
          await created?.delete().catch(() => {});
          throw new Error(toMessage(error));
        } finally {
          signingUp.current = false;
        }
      }

      const data = ensureDemoData();
      if (data.users.some((item) => item.email.toLowerCase() === cleanEmail)) {
        throw new Error("Bu email allaqachon ro'yxatdan o'tgan.");
      }

      const stamp = Date.now().toString(36);
      const uid = `u-${stamp}`;
      const companyId = `c-${stamp}`;
      data.companies.push({
        id: companyId,
        name: companyName,
        industry,
        directorName,
        email: cleanEmail,
        ownerUid: uid,
        plan: 'free',
        seats: null,
        paidUntil: null,
        active: true,
        memberCount: 1,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      data.users.push({
        uid,
        name: directorName,
        email: cleanEmail,
        password,
        role: 'direktor',
        companyId,
        blocked: false,
      });
      saveDemoData(data);
      try {
        localStorage.setItem(SESSION_KEY, uid);
      } catch {
        // xatolikni e'tiborsiz qoldiramiz
      }
      const profile = {
        uid,
        name: directorName,
        email: cleanEmail,
        role: 'direktor',
        companyId,
        companyName,
        blocked: false,
      };
      setUser(profile);
      return profile;
    }

    // Direktor o'z kompaniyasiga xodim qo'shadi. Tarif cheklovi shu yerda tekshiriladi.
    async function addEmployee({ name, email, password, jobTitle, role = 'xodim' }) {
      if (!user || user.role !== 'direktor' || !user.companyId) {
        throw new Error("Faqat direktor xodim qo'sha oladi.");
      }
      const cleanEmail = normalizeEmail(email);
      if (!name.trim() || !cleanEmail || password.length < 6) {
        throw new Error("Ism, email va kamida 6 belgili parolni kiriting.");
      }
      if (role !== 'xodim' && role !== 'rahbar') throw new Error("Rol noto'g'ri.");
      const profile = {
        name: name.trim(),
        email: cleanEmail,
        role,
        companyId: user.companyId,
        jobTitle: jobTitle?.trim() || ROLE_LABELS[role],
        blocked: false,
        createdAt: new Date().toISOString(),
      };
      // Tarif cheklovi: bepulda 5 kishigacha, muddat tugagan bo'lsa faqat ko'rish.
      await assertCanAddMember(user.companyId);

      if (isFirebaseConfigured) {
        try {
          const secondaryApp =
            getApps().find((item) => item.name === 'wordkontrol-creator') ??
            initializeFirebaseApp(firebaseConfig, 'wordkontrol-creator');
          const secondaryAuth = getAuth(secondaryApp);
          const cred = await createAuthUser(secondaryAuth, cleanEmail, password);
          try {
            await updateProfile(cred.user, { displayName: profile.name });
            await addMember(cred.user.uid, profile);
          } catch (error) {
            await cred.user.delete().catch(() => {});
            throw error;
          } finally {
            await signOut(secondaryAuth).catch(() => {});
          }
          return { uid: cred.user.uid, ...profile };
        } catch (error) {
          throw new Error(toMessage(error));
        }
      }

      const data = ensureDemoData();
      if (data.users.some((item) => item.email.toLowerCase() === cleanEmail)) {
        throw new Error("Bu email allaqachon ro'yxatdan o'tgan.");
      }
      const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      await addMember(uid, { ...profile, password });
      return { uid, ...profile };
    }

    // QR kod orqali parolsiz kirish: taklif kodi + ism yetarli.
    // Bunday odam "mehmon" bo'ladi: faqat o'z vazifasini ko'radi va topshiradi.
    async function joinByCode(code, name) {
      const cleanCode = code.trim().toUpperCase();
      const cleanName = name.trim();
      if (!cleanCode) throw new Error('Taklif kodini kiriting.');
      if (!cleanName) throw new Error('Ismingizni yozing.');
      const badCode = "Taklif kodi noto'g'ri yoki eskirgan.";
      const random = () => crypto.randomUUID().replace(/-/g, '');
      const cleanEmail = `mehmon-${random()}@join.wordkontrol.uz`;
      const makeProfile = (companyId) => ({
        name: cleanName,
        email: cleanEmail,
        role: 'mehmon',
        companyId,
        jobTitle: 'Mehmon',
        inviteCode: cleanCode,
        blocked: false,
        createdAt: new Date().toISOString(),
      });

      if (isFirebaseConfigured) {
        signingUp.current = true;
        let created = null;
        try {
          const codeSnap = await getDoc(doc(db, 'inviteCodes', cleanCode));
          if (!codeSnap.exists()) throw new Error(badCode);
          const cred = await createAuthUser(auth, cleanEmail, `B1-${random()}`);
          created = cred.user;
          await updateProfile(cred.user, { displayName: cleanName });
          // Joy bor-yo'qligini firestore.rules tekshiradi.
          await addMember(cred.user.uid, makeProfile(codeSnap.data().companyId));
          const profile = await loadFirebaseProfile(cred.user);
          setUser(profile);
          return profile;
        } catch (error) {
          await created?.delete().catch(() => {});
          throw new Error(toMessage(error));
        } finally {
          signingUp.current = false;
        }
      }

      const invite = (ensureDemoData().inviteCodes ?? []).find((item) => item.id === cleanCode);
      if (!invite) throw new Error(badCode);
      await assertCanAddMember(invite.companyId);
      const uid = `u-${random().slice(0, 12)}`;
      await addMember(uid, makeProfile(invite.companyId));
      try {
        localStorage.setItem(SESSION_KEY, uid);
      } catch {
        // xatolikni e'tiborsiz qoldiramiz
      }
      const data = ensureDemoData();
      const profile = demoProfile(data.users.find((item) => item.uid === uid), data.companies);
      setUser(profile);
      return profile;
    }

    async function logout() {
      if (isFirebaseConfigured) {
        await signOut(auth);
      } else {
        try {
          localStorage.removeItem(SESSION_KEY);
        } catch {
          // xatolikni e'tiborsiz qoldiramiz
        }
      }
      setUser(null);
    }

    async function resetPassword(email) {
      const cleanEmail = normalizeEmail(email);
      if (!isFirebaseConfigured) return;
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
      } catch (error) {
        if (error?.code !== 'auth/user-not-found') {
          throw new Error(toMessage(error));
        }
      }
    }

    return {
      user,
      loading,
      firebaseReady: isFirebaseConfigured,
      login,
      signupCompany,
      addEmployee,
      joinByCode,
      logout,
      resetPassword,
    };
  }, [user, loading, setUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth faqat AuthProvider ichida ishlatiladi.');
  return context;
}
