# Team Project (Avion) — holat

## Repo
- GitHub: https://github.com/muzamars3063-maker/team-project
- Branch: `main` (origin/main bilan sync)
- Oxirgi holat: push qilingan, lokal toza

## Kim nima qilgan (commitlar)
1. `ec27fbe` (2026-12-06) — **muzamars3063-maker** <muzamars3063@gmail.com> (Muzaffar, team-leader)
   - Xabar: "Boshlang'ich asos: React + Tailwind + react-router-dom, route'lar va admin panel"
   - Asos: React + Vite + Tailwind + react-router-dom, barcha route'lar, admin ramka, `db.example.json`, `db:reset` skripti.
2. `e1df0e9` (2026-12-06) — **tursunboyevamubina56-oss** <tursunboyevamubina56@gmail.com> (Mubina, branch: `mubina`)
   - Xabar: "Savat, buyurtma berish va admin Buyurtmalar (Mubina)"
   - O'zgargan fayllar (faqat o'ziniki, boshqaga tegilmagan):
     - `src/context/CartContext.jsx`
     - `src/pages/Cart/index.jsx`
     - `src/pages/Checkout/index.jsx`
     - `src/admin/Orders/index.jsx`
     - `src/admin/Orders/statuses.js` (yangi)

## Birlashirish
- `origin/mubina` `main`ga fast-forward merge qilindi (hech narsa o'chirilmadi/qo'shilmadi).
- Merge'dan keyin `npm run build` xatosiz o'tdi.
- Natija `origin/main`ga push qilindi. Hozir `main` = `e1df0e9`.

## Muhim qoidalar
- Har kim faqat o'z papkasida ishlaydi (quyidagi taqsimot bo'yicha).
- `db.json` GitHub'ga ketmaydi (`.gitignore`da). `db.example.json` — umumiy namuna.
- `App.jsx`, `db.example.json`, `package.json` — faqat Muzaffar o'zgartiradi.

## Mas'uliyat
- Muzaffar: `src/App.jsx`, `src/layouts`, `src/api`, `db.example.json`
- Muhammadsoli: `src/components/Header`, `Footer`, `src/pages/Search`, `src/admin/Subscribers`, `src/locales`
- Azizbek: `src/components/ui`, `src/pages/Home`, `src/admin/Dashboard`
- Asadbek: `src/pages/Products`, `Category`, `src/admin/Categories`
- Ibrohim: `src/pages/Product`, `src/admin/Products`, `Reviews`
- Mubina: `src/context/CartContext.jsx`, `src/pages/Cart`, `Checkout`, `src/admin/Orders` (tayyor, main'da)
- Kamronbek: `src/context/AuthContext.jsx`, `src/pages/Auth`, `Profile`, `Wishlist`, `src/admin/Users`
- Ismatilla: `src/pages/About`, `Landing`, `Contact`, `src/admin/Messages`, `Settings`

## Tekshiruv (oxirgi)
- `npm run build` — OK
- `npm run db:reset` — OK
- `git status` — toza (`main...origin/main`)

## Keyingi qadamlar
- GitHub'da 7 kishini Collaborator qilish va repo havolasini yuborish.
- Har kim: `git clone` -> `npm install` -> `npm run db:reset` -> `git checkout -b ismi`.
- PR kelganda Muzaffar tekshiradi va merge qiladi.
