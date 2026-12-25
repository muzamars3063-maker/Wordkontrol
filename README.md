# birga

Kafedra jamoalari uchun ish boshqaruv paneli: landing sahifa va admin panel. Muzaffar jamoasi uchun.

Loyiha avvalgi Wordkontrol matn tekshiruvchi ilovasi o'rniga qo'yildi (Git tarixida saqlanadi).

## Nima tayyor (Muzaffar — timlid qismi)

- Landing karkasi: yuqori menyu, bosh qism, "Kompaniya ochish" tugmasi, pastki qism
- Telefonda pastda turadigan menyu
- Kompaniya ochish formasi: nomi, sohasi, direktor ismi, email, parol
- Kirish: email va parol, "QR bilan" tugmasi (QR kirish — Ibrohim bo'limi)
- Parolni tiklash: emailga havola yuborish
- Rollar va himoya: har rol faqat o'z sahifasini ko'radi
- Firebase xavfsizlik qoidalari (`firestore.rules`): ruxsatsiz yozish yopilgan
- Admin panel karkasi: 8 bo'limli menyu
- Admin "Umumiy holat": kompaniyalar, odamlar, vazifalar soni va oylik tushum

## Rollar va marshrutlar

| Rol | Bosh sahifa | Kim ko'radi |
| --- | --- | --- |
| `admin` | `/admin` | Admin panelning barcha bo'limlari |
| `direktor` | `/panel` | Faqat direktor paneli |
| `xodim` | `/ish` | Faqat xodim sahifasi |

Ochiq sahifalar: `/` (landing), `/kirish`, `/kompaniya-ochish`, `/parolni-tiklash`, `/kirish/qr`.

Boshqa rol sahifasiga kirishga urinish o'z bosh sahifasiga qaytaradi. Kirmagan odam `/kirish` ga tushadi.

## Jamoa va bo'limlar

| Kim | Landing bloki | Admin panel bo'limi |
| --- | --- | --- |
| **Muzaffar, timlid** | Yuqori menyu, bosh qism, pastki qism | Umumiy holat |
| Muhammadsoli | Qanday ishlaydi | Shablonlar |
| Azizbek | Muammo va yechim | Barcha vazifalar |
| Asadbek | Kimlar uchun | Ish vaqtlari |
| Ibrohim | Telefonda | Foydalanuvchilar |
| Mubina | Tariflar | Kompaniyalar va to'lovlar |
| Kamronbek | Savol-javob | Ball qoidalari |
| Ismatilla | Jamoa | E'lonlar va jurnal |

Hali tayyor bo'lmagan blok va bo'limlar joyida "Tez orada" kartasi turadi. Har bir a'zo o'z JSX faylini qo'shib, shu joyni almashtiradi.

## Texnologiyalar

- React 18 + Vite 5
- React Router
- Tailwind CSS
- Firebase Auth + Firestore (ixtiyoriy; sozlanmasa demo rejim ishlaydi)

## Ishga tushirish

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # build natijasini ko'rish
```

## Demo rejim

`VITE_FIREBASE_*` qiymatlari berilmasa ilova demo rejimda ishlaydi. Ma'lumotlar brauzerda (`localStorage`) saqlanadi.

Demo hisoblar:

| Rol | Email | Parol |
| --- | --- | --- |
| Admin | `admin@birga.uz` | `admin123` |
| Direktor | `direktor@demo.uz` | `demo123` |
| Xodim | `xodim@demo.uz` | `demo123` |

## Firebase

1. `.env.example` ni `.env` qilib nusxalab, qiymatlarni to'ldiring.
2. Firestore'da `companies`, `users`, `tasks` kolleksiyalari ishlatiladi.
3. Xavfsizlik qoidalarini yuklang:

```bash
firebase deploy --only firestore:rules
```

Maxfiy qiymatlarni kodga yozmang; `.env` fayli `.gitignore` da.

## Obuna qoidasi

- Bepul: 5 kishigacha, 0 so'm
- Pro: har xodimga oyiga 15 000 so'm
- To'lov himoyada sinov rejimida: haqiqiy pul olinmaydi

## Deploy

Loyiha Vercel uchun tayyor (`vercel.json`). SPA marshrutlari `index.html` ga yo'naltiriladi.

## Tuzilma

```
src/
  main.jsx                  kirish nuqtasi (BrowserRouter, AuthProvider)
  App.jsx                   marshrutlar
  index.css                 Tailwind, rang palitrasi
  lib/auth.jsx              kirish, kompaniya ochish, rollar, chiqish
  lib/data.js               umumiy holat ma'lumotlari, narxlar
  lib/demo.js               demo ma'lumotlar
  firebase/config.js        Firebase init
  components/ui.jsx         Brand, Button, Field, SectionShell, PageStub
  components/RequireRole.jsx rol himoyasi
  components/AuthShell.jsx  kirish sahifalari karkasi
  components/landing/       LandingHeader, MobileNav, LandingFooter
  components/admin/         AdminLayout
  pages/landing/            Landing
  pages/auth/               Login, SignupCompany, ForgotPassword
  pages/admin/              AdminOverview
  pages/                    StubPage, NotFound
```

Loyiha qoidalari: [`AGENTS.md`](AGENTS.md).
