# Wordkontrol

Kichik kompaniya (masalan, kafe) uchun ish tizimi: landing, ish maydoni va admin panel. 3063-guruh loyihasi, timlid Muzaffar.

Loyiha avvalgi Wordkontrol matn tekshiruvchi ilovasi o'rniga qo'yildi (Git tarixida saqlanadi).

## Nima tayyor (Muzaffar — timlid qismi)

- Landing karkasi: yuqori menyu, bosh qism, "Kompaniya ochish" tugmasi, pastki qism
- Telefonda pastda turadigan menyu
- Kompaniya ochish formasi: nomi, sohasi, direktor ismi, email, parol
- Kirish: email va parol, "QR bilan" tugmasi (QR kirish — Ibrohim bo'limi)
- Parolni tiklash: emailga havola yuborish
- Rollar va himoya: har rol faqat o'z sahifasini ko'radi (admin, direktor, rahbar, xodim, mehmon)
- Qorong'i dizayn tizimi: `/dizayn`
- Boshqa a'zolar uchun bo'sh JSX fayllar ulangan (Mubinaning qismi tayyor)
- Firebase xavfsizlik qoidalari (`firestore.rules`): ruxsatsiz yozish yopilgan
- Admin panel karkasi: 8 bo'limli menyu
- Admin "Umumiy holat": kompaniyalar, odamlar, vazifalar soni va oylik tushum

## Rollar va marshrutlar

| Rol | Bosh sahifa | Nima ko'radi |
| --- | --- | --- |
| `admin` | `/admin` | Admin panelning 8 bo'limi |
| `direktor` | `/panel` | Panel, vazifalar, jamoa, maqsadlar, reyting, obuna, katta ekran |
| `rahbar` | `/panel/doska` | Vazifalar (beradi, qabul qiladi, qaytaradi), jamoa, maqsadlar, reyting |
| `xodim` | `/ish` | Mening kunim, vazifalar, jamoa, maqsadlar, reyting |
| `mehmon` | `/ish` | QR orqali kiradi, faqat o'z vazifasi |

Ochiq sahifalar: `/`, `/kirish`, `/kirish/qr`, `/kompaniya-ochish`, `/parolni-tiklash`.

Boshqa rol sahifasiga kirishga urinish o'z bosh sahifasiga qaytaradi. Kirmagan odam `/kirish` ga tushadi.

## Vazifaning yo'li

`new` Yangi → `work` Ishda → `check` Tekshiruvda → `done` Qabul qilindi. Rahbar sababini yozib `back` (Qaytarildi) qilishi mumkin.
Holat va ball bitta amalda yoziladi, qoida: `src/lib/points.js`.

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
| Admin | `admin@wordkontrol.uz` | `admin123` |
| Direktor | `direktor@demo.uz` | `demo123` |
| Rahbar | `rahbar@demo.uz` | `demo123` |
| Xodim | `xodim@demo.uz` | `demo123` |

Mehmon: `/kirish/qr`, taklif kodi `BAHOR2026`.

## Firebase

1. `.env.example` ni `.env` qilib nusxalab, qiymatlarni to'ldiring.
2. Authentication'da Email/Password usulini yoqing. Birinchi admin: hisob oching, keyin Console'da `users/{uid}.role` ni `admin` qiling.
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

Loyiha qoidalari: [`AGENTS.md`](AGENTS.md).
