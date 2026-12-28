# AGENTS.md

Wordkontrol: kichik kompaniya uchun ish tizimi (landing, ish maydoni, admin panel).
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

`admin`, `direktor`, `rahbar`, `xodim`, `mehmon`. Nomi va bosh sahifasi: `src/lib/roles.js`.
Marshrut `<RequireRole roles={[...]}>` bilan yopiladi, lekin haqiqiy himoya `firestore.rules` da.
Yangi kolleksiya yoki maydon qo'shsangiz, `firestore.rules` ga ham yozing.

## Vazifa holatlari

Faqat `new`, `work`, `check`, `done`, `back`. Holatni to'g'ridan-to'g'ri yozmang:
`startTask`, `submitTask`, `acceptTask`, `returnTask` (`src/lib/points.js`).

## Tuzilma

```
src/
  App.jsx                   hamma marshrutlar
  lib/roles.js              rollar
  lib/auth.jsx              kirish, kompaniya ochish, QR kirish, xodim qo'shish
  lib/members.js            a'zo qo'shish/o'chirish/bloklash, memberCount bilan birga
  lib/store.js              baza qatlami: useCollection, transact, createMany (rol bo'yicha filtr shu yerda)
  lib/points.js             holat va ball qoidalari
  lib/tariff.js, billing.js, goals.js, adminBilling.js   obuna va maqsadlar
  lib/demo.js               Firebase'siz demo ma'lumotlar
  components/               ui, RequireRole, CompanyLayout, AuthShell, landing/, admin/
  pages/                    landing, auth, admin, company, billing, goals
```

`App.jsx`, `lib/auth.jsx`, `lib/store.js`, layout, `firestore.rules` va `package.json` ni faqat Muzaffar o'zgartiradi.
Boshqalar faqat o'z sahifasini o'zgartiradi.

## Uslublar

- Yangi sahifa va komponentlar uchun Tailwind utility klasslaridan foydalaning.
- Ranglar CSS o'zgaruvchilar orqali olinadi: `text-[var(--text)]`, `bg-[var(--panel)]`,
  `bg-[var(--bg)]`, `border-[var(--border)]`, `text-[var(--muted)]`, `bg-[var(--accent)]`,
  `text-[var(--on-accent)]`, `bg-[var(--accent-soft)]`, `text-[var(--danger)]`.
- Komponentlar `src/components/ui.jsx` da, ko'rinishi `/dizayn` sahifasida. Yangi rang yoki tugma yasalmaydi.
- Umumiy sarlavha va oraliq: `SectionShell`.
- Matnlar o'zbek tilida.
- 2 probel indentatsiya, nuqtali vergul, bitta qo'shtirnoq.

## Ma'lumotlar

- Kolleksiyalar va kim yoza olishi: `firestore.rules`.
- A'zo qo'shish yoki o'chirish faqat `lib/members.js` orqali: `memberCount` tarif chegarasini ushlab turadi.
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
