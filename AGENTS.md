# AGENTS.md

Wordkontrol — matnni tekshirish va tartibga solish uchun React + Vite ilovasi.
Loyiha egasi: Muzaffar (team lead).

## Buyruqlar

```bash
npm install       # bog'liqliklarni o'rnatish
npm run dev       # dev server
npm run build     # production build -> dist/
npm run preview   # build natijasini ko'rish
```

Har qanday o'zgarishdan keyin `npm run build` xatosiz o'tishi kerak.

## Tuzilma

```
src/
  main.jsx              kirish nuqtasi: BrowserRouter + I18nProvider
  App.jsx               marshrutlar
  App.css               umumiy komponent uslublari
  index.css             Tailwind direktivalari, mavzular (CSS o'zgaruvchilar)
  components/           Layout, Header, StatsGrid, Editor, CaseToolbar,
                        IssueList, TopWords, HistoryPanel, Progress
  pages/                TextChecker, Tariffs, Team, NotFound
  hooks/                useLocalStorage
  lib/text.js           statistika, xato qidirish, tuzatish, registr
  data/tariff.js        tarif rejalari (narx, limitlar)
  i18n/                 uz.js, en.js, ru.js va I18nProvider
  firebase/config.js    Firebase init (env o'zgaruvchilaridan)
```

## Marshrutlar

- `/` — matn tekshiruvi (`TextChecker`)
- `/tariflar` — tariflar (`Tariffs`), `data/tariff.js` va `Progress` dan foydalanadi
- `/jamoa` — team lead sahifasi (`Team`)
- `*` — 404 (`NotFound`)

## Uslublar

- Yangi sahifa va komponentlar uchun Tailwind utility klasslaridan foydalaning.
- Ranglar CSS o'zgaruvchilar orqali olinadi: `text-[var(--text)]`, `bg-[var(--panel)]`,
  `border-[var(--border)]`, `text-[var(--muted)]`, `bg-[var(--accent)]`.
  Shu sababli yorug' va qorong'i rejim avtomatik ishlaydi.
- Mavjud `.panel`, `.chip-button`, `.ghost-button`, `.primary-button` klasslarini qayta ishlatish mumkin.
- 2 probel indentatsiya, nuqtali vergul, bitta qo'shtirnoq.

## Matnlar va i18n

- Interfeysdagi barcha matnlar `src/i18n/{uz,en,ru}.js` fayllarida bo'lishi kerak.
  Komponentda `const { t } = useI18n();` va `t('kalit')` ishlatiladi.
- Yangi kalit qo'shsangiz, uchta tilda ham qo'shing.
- `findIssues()` matn o'rniga i18n kalitlarini qaytaradi: `titleKey`, `detailKey`, `params`.
- Til tanlash `localStorage` dagi `wordkontrol:lang` kalitida saqlanadi (default: `uz`).

## Ma'lumot saqlash

Barcha foydalanuvchi ma'lumotlari brauzerda (`localStorage`) saqlanadi:
`wordkontrol:text`, `wordkontrol:history`, `wordkontrol:dark`, `wordkontrol:plan`, `wordkontrol:lang`.

## Firebase

- `src/firebase/config.js` `VITE_FIREBASE_*` env o'zgaruvchilaridan Firebase'ni ishga tushiradi.
- Barcha qiymatlar berilmaguncha `isFirebaseConfigured` false bo'ladi va ilova Firebase'siz ishlaydi.
- Maxfiy qiymatlarni kodga yozmang; `.env` fayli `.gitignore` da. Namuna: `.env.example`.

## Deploy

- `vercel.json` SPA rewrite qoidasini va build sozlamalarini saqlaydi.
- Vercel'da Firebase kalitlari Environment Variables bo'limiga qo'shiladi.
