# Wordkontrol

Matnni tekshirish uchun React + Vite ilovasi. Muzaffar jamoasi uchun.

## Nima qiladi

- So'z, belgi, gap va abzats sanagichi
- O'qish va so'zlash vaqtini hisoblash
- Takrorlangan so'zlar va xatolarni topish, bir tugma bilan tuzatish
- Registr almashtirish: KATTA, kichik, gap uslubi, sarlavha, tozalash
- Matnni nusxalash va `.txt` fayl qilib yuklab olish
- Tarix: matn versiyalari brauzerda (`localStorage`) saqlanadi
- Yorug' va qorong'i rejim
- 3 til: o'zbekcha, inglizcha, ruscha
- Tariflar sahifasi (4 ta reja, oylik/yillik hisob)

## Sahifalar

| Yo'l | Sahifa |
| --- | --- |
| `/` | Matn tekshiruvi |
| `/tariflar` | Tariflar |
| `/jamoa` | Team lead haqida |
| `*` | 404 sahifa |

## Texnologiyalar

- React 18 + Vite 5
- React Router (marshrutlash)
- Tailwind CSS (yangi sahifalar uslublari)
- Firebase (`src/firebase/config.js`, ixtiyoriy)
- I18n: `src/i18n/` (uz, en, ru)

## Ishga tushirish

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # build natijasini ko'rish
```

## Muhit o'zgaruvchilari

Firebase ishlatish uchun `.env.example` ni `.env` qilib nusxalab, qiymatlarni to'ldiring:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

Qiymatlar bo'lmasa ilova Firebase'siz ishlaydi.

## Deploy

Loyiha Vercel uchun tayyor (`vercel.json`). SPA marshrutlari `index.html` ga yo'naltiriladi.

## Tuzilma

```
src/
  main.jsx            kirish nuqtasi (BrowserRouter, I18nProvider)
  App.jsx             marshrutlar
  App.css             komponent uslublari
  index.css           Tailwind direktivalari, global uslublar va mavzular
  components/         Layout, Header, StatsGrid, Editor, CaseToolbar,
                      IssueList, TopWords, HistoryPanel, Progress
  pages/              TextChecker, Tariffs, Team, NotFound
  hooks/              useLocalStorage
  lib/text.js         statistika, xato qidirish, tuzatish
  data/tariff.js      tarif rejalari
  i18n/               uz, en, ru lug'atlari va I18nProvider
  firebase/config.js  Firebase ulanishi
```

Loyiha qoidalari: [`AGENTS.md`](AGENTS.md).
