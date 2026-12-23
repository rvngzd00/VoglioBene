# Voglio Bene · Rīga

Müstəqil dizayn demosu. React, Vite, CSS və Three.js. Əsas dil latış dilidir. İngiliscə `/?lang=en`, rusca `/?lang=ru` işləyir. Birbaşa menyuya keçid üçün `#menu` əlavə et. Tablein LV və EN dillərini dəstəklədiyi üçün rusca saytdan ingiliscə rezervasiyaya keçilir.

## Lokal baxış

Node.js 22.23.2 və npm 10.9.8 ilə sınaqdan keçirilib. Layihə qovluğunda bu əmrləri icra et.

```sh
npm ci
npm run dev
```

Yığılmış versiyanı açmaq üçün `npm run build` və sonra `npm run preview` işlət. Faylı brauzerdə birbaşa açmaq əvəzinə lokal HTTP serverdən istifadə et.

## Vercel demosu

1. ZIP-dən istifadə edirsənsə, onu aç. Kök qovluqda `package.json`, `index.html` və `vercel.json` olmalıdır.
2. Vercel-də layihəni Vite kimi import et. Alternativ olaraq layihə qovluğunda `npx vercel` ilə preview yarat. Build əmri `npm run build`, çıxış qovluğu `dist` olur. Əlavə açar, verilənlər bazası və mühit dəyişəni tələb olunmur.
3. Linki göndərməzdən əvvəl telefon və gizli pəncərədə giriş icazəsini yoxla. İstənilən vaxt preview-u Vercel layihəsindən silmək olar. Saytın indekslənməməsi üçün HTML və Vercel başlıqlarında noindex var. Bu, girişə parol qoymur.

Müştəriyə yalnız demo linkini və ya ekran görüntülərini paylaş. Araşdırma və məktub layihənin dist qovluğuna daxil edilmir. Demo restoranın həqiqi Tablein rezervasiyasına, xəritəyə və əlaqə ünvanlarına yönləndirir. Sınaq üçün sifariş və ya məktub göndərmə.

## Fayllar

- `src/content.js` — interfeys mətnləri və keçidlər. İş vaxtları `src/main.jsx` daxilində Strip və Visit bölmələrindədir.
- `src/food.js`, `src/drinks.js`, `src/wines.json` — 54 yemək, 55 digər içki, 19 qədəh və 141 şüşə şərab seçimi. Qiymətlər statikdir. Şərab sətirlərində ad, il, üzüm, bölgə, avro ilə qiymət və qədəhin millilitr həcmi saxlanılır. Şüşələrdə son sahə boşdur.
- `src/MenuSection.jsx`, `src/catalogue.js` və `src/menu.css` — 20 şəkilli önizləmə, animasiyalı tam menyu, axtarış və filtrlər.
- `src/main.jsx`, `src/styles.css`, `src/art.jsx` — interfeys, hərəkət və SVG ornamentləri.
- `src/dish.js` — Three.js ilə qurulan teksturalı relyef səthləri. Yeməklər üst görünüş üçün modelləşdirilib. Tam 360° skan deyillər. WebGL olmadıqda və azaldılmış hərəkət seçimində WebP şəkillər işləyir.
- `public/images` — generativ konsept vizualları. Restoranın təsdiqlədiyi orijinal fotoşəkillər, brend faylları, menyu qiymətləri və cari iş saatları ilə buraxılışdan əvvəl yenilə.
- `src/Fraunces.woff2` — [Fraunces](https://github.com/google/fonts/tree/main/ofl/fraunces) dəyişən şriftinin latın əlifbası üçün hazırlanan alt çoxluğu. DM Sans, Caveat, Lora və Manrope Fontsource ilə təmin olunur. Lisenziyalar `public/licenses` daxilindədir.
- `qa/check.mjs` — yığılmış saytı lokal HTTP serverdə sınaqdan keçirir. Testlər üçün `npx playwright install chromium --only-shell webkit`, sonra `npm run lint`, `npm run build`, `npm test` işlət.
