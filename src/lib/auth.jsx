import { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db, firebaseConfig, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

const AuthContext = createContext(null);

const SESSION_KEY = 'birga:session';

export const ROLE_HOME = { admin: '/admin', direktor: '/panel', xodim: '/ish' };
export const ROLE_LABELS = { admin: 'Admin', direktor: 'Direktor', xodim: 'Xodim' };

export const FREE_PEOPLE_LIMIT = 5;

export function homeForRole(role) {
  return ROLE_HOME[role] ?? '/';
}

function genCode() {
  const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${part()}-${part()}`;
}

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

// Kompaniyadagi odamlar soni: direktor + xodimlar (admin hisobga olinmaydi).
export function companyPeopleCount(users, companyId) {
  return users.filter((item) => item.companyId === companyId && item.role !== 'admin').length;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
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
  }, []);

  const value = useMemo(() => {
    async function login(email, password) {
      const cleanEmail = email.trim().toLowerCase();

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

      const data = ensureDemoData();
      const found = data.users.find(
        (item) => item.email.toLowerCase() === cleanEmail && item.password && item.password === password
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
      const cleanEmail = email.trim().toLowerCase();

      if (isFirebaseConfigured) {
        try {
          const cred = await createAuthUser(auth, cleanEmail, password);
          await updateProfile(cred.user, { displayName: directorName });
          const companyRef = doc(collection(db, 'companies'));
          await setDoc(companyRef, {
            name: companyName,
            industry,
            directorName,
            email: cleanEmail,
            ownerUid: cred.user.uid,
            plan: 'free',
            subscriptionUntil: null,
            createdAt: new Date().toISOString(),
          });
          await setDoc(doc(db, 'users', cred.user.uid), {
            name: directorName,
            email: cleanEmail,
            role: 'direktor',
            companyId: companyRef.id,
            blocked: false,
            createdAt: new Date().toISOString(),
          });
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
          throw new Error(toMessage(error));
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
        subscriptionUntil: null,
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
    async function addEmployee({ name, email, password, jobTitle }) {
      if (!user || user.role !== 'direktor' || !user.companyId) {
        throw new Error("Faqat direktor xodim qo'sha oladi.");
      }
      const cleanEmail = email.trim().toLowerCase();

      if (isFirebaseConfigured) {
        const snap = await getDoc(doc(db, 'companies', user.companyId));
        const company = snap.exists() ? snap.data() : null;
        const usersSnap = await getDocs(collection(db, 'users'));
        const people = usersSnap.docs
          .map((item) => item.data())
          .filter((item) => item.companyId === user.companyId && item.role !== 'admin').length;
        if ((company?.plan ?? 'free') === 'free' && people >= FREE_PEOPLE_LIMIT) {
          throw new Error(
            `Bepul tarifda ${FREE_PEOPLE_LIMIT} kishigacha. ${FREE_PEOPLE_LIMIT + 1}-xodim uchun Pro tarif kerak.`
          );
        }
        try {
          const secondaryApp =
            getApps().find((item) => item.name === 'birga-creator') ??
            initializeFirebaseApp(firebaseConfig, 'birga-creator');
          const secondaryAuth = getAuth(secondaryApp);
          const cred = await createAuthUser(secondaryAuth, cleanEmail, password);
          await updateProfile(cred.user, { displayName: name });
          await signOut(secondaryAuth);
          await setDoc(doc(db, 'users', cred.user.uid), {
            name,
            email: cleanEmail,
            role: 'xodim',
            companyId: user.companyId,
            jobTitle: jobTitle || 'Xodim',
            blocked: false,
            createdAt: new Date().toISOString(),
          });
          return { uid: cred.user.uid, name, email: cleanEmail, role: 'xodim', companyId: user.companyId };
        } catch (error) {
          throw new Error(toMessage(error));
        }
      }

      const data = ensureDemoData();
      const company = data.companies.find((item) => item.id === user.companyId);
      const people = data.users.filter(
        (item) => item.companyId === user.companyId && item.role !== 'admin'
      ).length;
      if ((company?.plan ?? 'free') === 'free' && people >= FREE_PEOPLE_LIMIT) {
        throw new Error(
          `Bepul tarifda ${FREE_PEOPLE_LIMIT} kishigacha. ${FREE_PEOPLE_LIMIT + 1}-xodim uchun Pro tarif kerak.`
        );
      }
      if (data.users.some((item) => item.email.toLowerCase() === cleanEmail)) {
        throw new Error("Bu email allaqachon ro'yxatdan o'tgan.");
      }
      const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      data.users.push({
        uid,
        name,
        email: cleanEmail,
        password,
        role: 'xodim',
        companyId: user.companyId,
        jobTitle: jobTitle || 'Xodim',
        blocked: false,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      saveDemoData(data);
      return { uid, name, email: cleanEmail, role: 'xodim', companyId: user.companyId };
    }

    // QR kod orqali parolsiz kirish: taklif kodi + ism yetarli.
    async function joinByCode(code, name) {
      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode) throw new Error('Taklif kodini kiriting.');

      if (isFirebaseConfigured) {
        const codeSnap = await getDoc(doc(db, 'inviteCodes', cleanCode));
        if (!codeSnap.exists()) throw new Error("Taklif kodi noto'g'ri yoki eskirgan.");
        const { companyId } = codeSnap.data();
        const cleanEmail = `${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36)}@join.birga.uz`;
        const hiddenPassword = `B1rga-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
        try {
          const cred = await createAuthUser(auth, cleanEmail, hiddenPassword);
          await updateProfile(cred.user, { displayName: name });
          await setDoc(doc(db, 'users', cred.user.uid), {
            name,
            email: cleanEmail,
            role: 'xodim',
            companyId,
            blocked: false,
            createdAt: new Date().toISOString(),
          });
          const profile = await loadFirebaseProfile(cred.user);
          setUser(profile);
          return profile;
        } catch (error) {
          throw new Error(toMessage(error));
        }
      }

      const data = ensureDemoData();
      const invite = (data.inviteCodes ?? []).find((item) => item.id === cleanCode);
      if (!invite) throw new Error("Taklif kodi noto'g'ri yoki eskirgan.");
      const company = data.companies.find((item) => item.id === invite.companyId);
      if (!company) throw new Error('Kompaniya topilmadi.');
      if (company.plan === 'free') {
        const people = data.users.filter(
          (item) => item.companyId === company.id && item.role !== 'admin'
        ).length;
        if (people >= FREE_PEOPLE_LIMIT) {
          throw new Error('Bu kompaniyada bepul joy tugagan. Direktordan Pro tarifga o\'tishni so\'rang.');
        }
      }
      const uid = `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      const cleanEmail = `${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36)}@join.birga.uz`;
      data.users.push({
        uid,
        name: name.trim(),
        email: cleanEmail,
        password: `B1rga-${Math.random().toString(36).slice(2)}`,
        role: 'xodim',
        companyId: company.id,
        jobTitle: 'Xodim',
        blocked: false,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      saveDemoData(data);
      try {
        localStorage.setItem(SESSION_KEY, uid);
      } catch {
        // xatolikni e'tiborsiz qoldiramiz
      }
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
      const cleanEmail = email.trim().toLowerCase();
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
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth faqat AuthProvider ichida ishlatiladi.');
  return context;
}
