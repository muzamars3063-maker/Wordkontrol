# AGENTS.md

birga — kafedra jamoalari uchun ish boshqaruv paneli (landing + admin panel).
React + Vite ilovasi. Loyiha egasi: Muzaffar (team lead).

## Buyruqlar

```bash
npm install       # bog'liqliklarni o'rnatish
npm run dev       # dev server
npm run build     # production build -> dist/
npm run preview   # build natijasini ko'rish
```

Har qanday o'zgarishdan keyin `npm run build` xatosiz o'tishi kerak.

## Rollar

- `admin` — platforma admini. Faqat `/admin/*` sahifalarini ko'radi.
- `direktor` — kompaniya egasi. Faqat `/panel` sahifasini ko'radi.
- `xodim` — faqat `/ish` sahifasini ko'radi.

Himoya: `RequireRole` komponenti marshrutni yopadi; yozish huquqi `firestore.rules` da ham tekshiriladi.
Yangi rol sahifasi qo'shsangiz, `src/lib/auth.jsx` dagi `ROLE_HOME` ga ham yozing.

## Tuzilma

```
src/
  main.jsx                  kirish nuqtasi: BrowserRouter + AuthProvider
  App.jsx                   marshrutlar
  index.css                 Tailwind direktivalari, rang (CSS o'zgaruvchilar)
  lib/auth.jsx              AuthProvider, useAuth, login, signupCompany, logout, resetPassword
  lib/data.js               loadOverview, formatMoney, formatDate, narx konstantalari
  lib/demo.js               Firebase'siz demo ma'lumotlar (localStorage)
  firebase/config.js        Firebase init (env o'zgaruvchilaridan)
  components/ui.jsx         Brand, Button, buttonClass, Field, SelectField, SectionShell, PageStub
  components/RequireRole.jsx rol himoyasi
  components/AuthShell.jsx  kirish sahifalari uchun karkas
  components/landing/       LandingHeader, MobileNav, LandingFooter
  components/admin/         AdminLayout (ADMIN_MENU ro'yxati)
  pages/landing/Landing.jsx Landing sahifasi (Hero + bloklar uchun joylar)
  pages/auth/               Login, SignupCompany, ForgotPassword
  pages/admin/AdminOverview.jsx "Umumiy holat"
  pages/StubPage.jsx        tayyor bo'lmagan sahifalar uchun karta
  pages/NotFound.jsx        404
```

## Marshrutlar

- `/` — landing
- `/kirish`, `/kompaniya-ochish`, `/parolni-tiklash` — ochiq kirish sahifalari
- `/kirish/qr` — QR kirish joyi (Ibrohim)
- `/admin` va `/admin/*` — admin panel (rol: `admin`)
- `/panel` — direktor paneli (rol: `direktor`, Ismatilla)
- `/ish` — xodim sahifasi (rol: `xodim`, Asadbek)
- `*` — 404

## Bloklar va bo'limlar

Landing bloklari `src/pages/landing/Landing.jsx` dagi `BLOCKS` ro'yxatida.
Admin bo'limlari `src/components/admin/AdminLayout.jsx` dagi `ADMIN_MENU` ro'yxatida.
Hali bo'sh blok/bo'lim o'rnida `PageStub` kartasi turadi.

Yangi blokni ulash: o'z JSX komponentingizni yaratib, `BLOCKS` yoki `ADMIN_MENU` dagi joyga qo'ying.
Boshqa bloklarning kodi yoki fayllariga tegmaslik kerak — PR faqat o'z papkangizni o'zgartirsin.

## Uslublar

- Yangi sahifa va komponentlar uchun Tailwind utility klasslaridan foydalaning.
- Ranglar CSS o'zgaruvchilar orqali olinadi: `text-[var(--text)]`, `bg-[var(--panel)]`,
  `bg-[var(--bg)]`, `border-[var(--border)]`, `text-[var(--muted)]`, `bg-[var(--accent)]`,
  `text-[var(--on-accent)]`, `bg-[var(--accent-soft)]`, `text-[var(--danger)]`.
- Umumiy tugma: `Button` yoki `buttonClass('primary' | 'outline' | 'soft')`.
- Umumiy sarlavha va oraliq: `SectionShell`.
- Matnlar o'zbek tilida.
- 2 probel indentatsiya, nuqtali vergul, bitta qo'shtirnoq.

## Ma'lumotlar

- Firestore kolleksiyalari: `companies`, `users`, `tasks`.
- `users/{uid}`: `{ name, email, role: 'admin' | 'direktor' | 'xodim', companyId }`
- `companies/{id}`: `{ name, industry, directorName, email, ownerUid, plan: 'free' | 'pro', createdAt }`
- `tasks/{id}`: `{ companyId, title, assigneeUid, status, points, createdAt }`
- Firebase sozlanmagan bo'lsa `lib/demo.js` ma'lumotlari ishlatiladi, sessiya `localStorage` da.
- Obuna: bepul 5 kishigacha; Pro har xodimga oyiga 15 000 so'm. To'lov sinov rejimida.

## Firebase

- `src/firebase/config.js` `VITE_FIREBASE_*` env o'zgaruvchilaridan Firebase'ni ishga tushiradi.
- Barcha qiymatlar berilmaguncha `isFirebaseConfigured` false bo'ladi.
- Qoidalar: `firestore.rules` (Firestore Console yoki `firebase deploy --only firestore:rules`).
- Maxfiy qiymatlarni kodga yozmang; `.env` fayli `.gitignore` da. Namuna: `.env.example`.

## Deploy

- `vercel.json` SPA rewrite qoidasini va build sozlamalarini saqlaydi.
- Vercel'da Firebase kalitlari Environment Variables bo'limiga qo'shiladi.
