import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config.js';
import { ensureDemoData, saveDemoData } from './demo.js';

const AuthContext = createContext(null);

const SESSION_KEY = 'birga:session';

export const ROLE_HOME = { admin: '/admin', direktor: '/panel', xodim: '/ish' };
export const ROLE_LABELS = { admin: 'Admin', direktor: 'Direktor', xodim: 'Xodim' };

export function homeForRole(role) {
  return ROLE_HOME[role] ?? '/';
}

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
  };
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
          setUser(profile);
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
    setUser(sessionUser ? demoProfile(sessionUser, data.companies) : null);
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

      try {
        localStorage.setItem(SESSION_KEY, found.uid);
      } catch {
        // xotiradagi sessiya yetarli emas, lekin holat saqlanadi
      }
      const profile = demoProfile(found, data.companies);
      setUser(profile);
      return profile;
    }

    async function signupCompany({ companyName, industry, directorName, email, password }) {
      const cleanEmail = email.trim().toLowerCase();

      if (isFirebaseConfigured) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
          await updateProfile(cred.user, { displayName: directorName });
          const companyRef = doc(collection(db, 'companies'));
          await setDoc(companyRef, {
            name: companyName,
            industry,
            directorName,
            email: cleanEmail,
            ownerUid: cred.user.uid,
            plan: 'free',
            createdAt: new Date().toISOString(),
          });
          await setDoc(doc(db, 'users', cred.user.uid), {
            name: directorName,
            email: cleanEmail,
            role: 'direktor',
            companyId: companyRef.id,
            createdAt: new Date().toISOString(),
          });
          const profile = {
            uid: cred.user.uid,
            name: directorName,
            email: cleanEmail,
            role: 'direktor',
            companyId: companyRef.id,
            companyName,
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
        plan: 'free',
        createdAt: new Date().toISOString().slice(0, 10),
      });
      data.users.push({
        uid,
        name: directorName,
        email: cleanEmail,
        password,
        role: 'direktor',
        companyId,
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
      };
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
        // Email mavjudligini oshkor qilmaymiz: foydalanuvchi topilmasa ham muvaffaqiyat qaytaramiz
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
