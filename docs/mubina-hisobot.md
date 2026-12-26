# Mubina ulushi: "Obuna va maqsadlar" (holat: 26.12.2026)

## Qisqacha

7 ta ishdan **6 tasi va `Progress` komponenti demo rejimda tayyor**, 1 tasi (tarif cheklovi) qilinmagan.
**Haqiqiy Firebase bilan hech narsa sinalmagan.**

## Qilingan ishlar

| Ish | Holat | Fayllar |
|---|---|---|
| Umumiy `Progress` komponenti | Tayyor | `src/components/Progress.jsx` |
| Narx, muddat va limit hisobi | Tayyor | `src/lib/tariff.js` |
| Bosh sahifada "Tariflar" va kalkulyator | Tayyor, saytda ko'rinadi | `src/pages/landing/Tariffs.jsx` |
| Obuna sahifasi (direktor) | Tayyor, saytga ulanmagan | `src/pages/billing/Subscription.jsx`, `src/lib/billing.js` |
| To'lov formasi (sinov to'lovi) | Tayyor | `src/pages/billing/PaymentForm.jsx` |
| Maqsadlar va yangi maqsad | Tayyor, saytga ulanmagan | `src/pages/goals/`, `src/lib/goals.js` |
| Admin: kompaniyalar va to'lovlar | Tayyor, ulangan | `src/pages/admin/AdminCompanies.jsx`, `src/lib/adminBilling.js` |

Admin sahifasida TZ dan tashqari: umumiy raqamlar, qidiruv va filtrlar, to'lovlar tarixi va sanalari, tasdiqlashdan oldin natija, takror chek ogohlantirishi.

## Umumiy fayllarga kiritilgan o'zgarish (Muzaffar, ko'rib chiq)

- `src/App.jsx`: `/admin/kompaniyalar` dagi bo'sh karta `AdminCompanies` ga almashtirildi (1 import, 1 yo'l).
- `src/pages/landing/Landing.jsx`: "tariflar" blokiga `Tariffs` ulandi; blokda `content` bo'lsa shu ko'rsatiladi.

## Sinovlar

- **Avtomatik tekshiruvlar: 79 ta**, oxirgi yurgizishda hammasi o'tdi:
  narx va muddat 53, to'lov 5, maqsadlar 7, maqsadlar (soxta Firebase) 5, admin 9.
  Skriptlar vaqtinchalik, repoga kirmagan (loyihada test vositasi yo'q).
- `npm run build` o'tdi.
- **Mustaqil ko'rik 5 bosqichda** (AI tekshiruvchi agentlar): tarif hisobi, obuna, maqsadlar, admin va oxirida butun ulush (kod va xavfsizlik). Topilgan xatolarning ko'pi tuzatildi.
- **Brauzerda (demo rejim, telefon o'lchami 360px):** kalkulyator, to'lov yuborish, ikki marta bosish, tasdiqlash, to'xtatish, maqsad qo'shish, foiz, filtrlar.
- Jamoadosh (odam) ko'rigi hali bo'lmagan.

## Qilinmagan ishlar va sababi

| Nima | Nega | Kim |
|---|---|---|
| Tarif cheklovi Firebase qoidalarida (6-odam, muddat tugaganda faqat ko'rish) | Hali navbati kelmagan; `firestore.rules` umumiy fayl, kelishib o'zgartirish kerak | Mubina + Muzaffar |
| `payments`, `goals` uchun qoidalar | O'sha sabab. Ularsiz Firebase'da to'lov va maqsadlar ishlamaydi | Mubina + Muzaffar |
| Mavjud qoidalarni kuchaytirish | Meniki emas. Tafsilot alohida yuboriladi (repo ochiq, bu yerga yozilmadi). **Firebase ulashdan oldin qilish kerak** | Muzaffar |
| `/obuna`, `/maqsadlar` yo'llari va menyu | `App.jsx` va layout Muzaffarniki | Muzaffar |
| Vazifa formasida maqsad tanlash (`goalId`) va "bekor qilingan" holati | Vazifa formasi boshqa a'zoda. Ulanmaguncha maqsad foizi 0 | Muhammadsoli |
| Demo Pro kompaniyalarda `paidUntil`, `seats` yo'q, shuning uchun "muddati tugagan" ko'rinadi | `demo.js` meniki emas | Muzaffar |
| Haqiqiy Firebase sinovi | Firebase loyihasi ulanmagan | Ulangandan keyin Mubina |
| Matnlarni tarjima fayliga chiqarish | Repoda i18n yo'q | Kelishish kerak |

## Ma'lum kamchiliklar

- 50 tadan ko'p yozuvda ro'yxat tartibi kafolatlanmaydi (Firebase indeksi va sahifalash kerak).
- Admin va obuna sahifalari xodimlarni sanash uchun `users` ni `limit` siz o'qiydi.
- Takror chek 50 talikdan tashqarida boshqacha yozilgan bo'lsa (`AB-1` / `AB1`) sezilmaydi.
- Oy oxirida to'langan muddat bir necha kun siljishi mumkin.
- Bosh sahifada ikkinchi asosiy tugma bor ("bitta asosiy tugma" qoidasi).

## Tasdiqlashing kerak bo'lgan qarorlar

1. Limitga direktor va mehmon kiradi, bloklangan kirmaydi.
2. Pro muddati tugasa: 5 kishigacha bepulga o'tadi, ko'p bo'lsa faqat ko'rish.
3. Muddat `max(bugun, eski muddat)` dan uzayadi.
4. O'rin ko'paysa qolgan kunlar mutanosib qisqaradi. Kamaysa ko'paymaydi (ogohlantiriladi).
5. 12 o'ringa 13-odam qo'shilmaydi.
6. "To'xtatish" = faqat ko'rish.
7. Bekor qilingan vazifa foizga kirmaydi.
8. To'lov: 1-12 oy, ko'pi bilan 500 kishi.

## Ulash uchun (Muzaffar)

```jsx
import Subscription from './pages/billing/Subscription.jsx'; // faqat direktor
import Goals from './pages/goals/Goals.jsx';                 // direktor qo'shadi, a'zolar ko'radi
```

`/obuna` ni `<RequireRole role="direktor">` ichida yoping. `RequireRole` hozir bitta rol qabul qiladi, `/maqsadlar` ni xodim ham ko'rishi uchun yo'l har ikki rolda kerak.

## Ko'rish

`npm run dev`. Admin: `/kirish` dan demo admin bilan kiring, "Kompaniyalar va to'lovlar". Demo ma'lumot faqat o'sha brauzerda saqlanadi.
