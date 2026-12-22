# Avion — Online do'kon (Wordkontrol)

Jamoaviy React + Vite loyihasi. Team-leader: **Muzaffar** (`muzamars3063-maker`).

## Ishga tushirish

```bash
npm install
npm run db:reset
npm run dev
```

`npm run dev` Vite bilan birga `json-server`ni (3001-port) avtomatik ishga tushiradi.

## Skriptlar

- `npm run dev` — dev server + mock API
- `npm run build` — production build
- `npm run lint` — oxlint
- `npm run api` — faqat json-server
- `npm run db:reset` — `db.json` ni `db.example.json` dan tiklash

## Tuzilma

Barcha JSX komponentlar `src/` ichida ulangan:
- `src/App.jsx` — barcha ommaviy (13 ta) va admin (9 ta) route'lar
- `src/main.jsx` — `BrowserRouter`, `AuthProvider`, `WishlistProvider`, `CartProvider`
- `src/layouts/` — `MainLayout`, `AdminLayout`
- `src/components/` — `Header`, `Footer`, `ProtectedRoute`, `ui/ProductCard`
- `src/context/` — `AuthContext`, `CartContext`, `WishlistContext`
- `src/pages/`, `src/admin/` — sahifalar va admin bo'limlar
- `src/api/api.js`, `db.example.json` — mock API va namuna ma'lumotlar

## Demo hisoblar

| Rol | Email | Parol |
|---|---|---|
| Administrator | `admin@avion.uz` | `admin123` |
| Mijoz | `ali@example.com` | `user123` |
