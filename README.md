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

## Ishga tushirish

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # build natijasini ko'rish
```

## Tuzilma

```
src/
  main.jsx            kirish nuqtasi
  App.jsx             holat va sahifa yig'ilishi
  App.css             sahifa uslublari
  index.css           global uslublar va mavzular
  components/         Header, StatsGrid, Editor, CaseToolbar,
                      IssueList, TopWords, HistoryPanel
  hooks/              useLocalStorage
  lib/text.js         statistika, xato qidirish, tuzatish
```
