# Demo üçün yoxlama nəticələri

24 dekabr 2026 · Lokal Vite yığımı, Node 22.23.2.

| Yoxlama | Nəticə |
|---|---|
| ESLint, Vite build | PASS |
| npm audit --omit=dev | PASS · məlum problem sayı 0 |
| Playwright | PASS · Chromium 1440×900 və 390×844 WebGL ilə, 1024×768 WebGL olmadan, 320×740 azaldılmış hərəkətlə. WebKit 390×844 |
| axe-core | PASS · Chromium-da dörd konfiqurasiyanın hər birində LV, EN və RU üçün avtomatik pozuntu tapılmadı |
| Responsive audit | PASS · 11 ekran ölçüsü × 3 dil, 33 baxış, son hesabatda 0 tapıntı |

Birinci mərhələdə toxunma sahələri, şriftin latış işarələri, alt rezervasiya düyməsinin kontrastı və WebGL teksturasının ölçüsü düzəldildi. İkinci mərhələdə slaydların seçimi ilə menyunun uyğunluğu və 3D səthin kənarı yoxlanıldı. Son mərhələdə hərəkət ayarını dəyişəndə WebGL vəziyyətinin sıfırlanması və loqonun əlçatan adı düzəldilib yenidən sınaqdan keçirildi.

Yoxlanmış yollar `/`, `/?lang=en` və `/?lang=ru`. Ölçülər 320×740, 360×800, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1280×800, 1440×900, 1920×1080, 2560×1440. Sınaqlar slaydların təkrar dəyişməsini, sürüşdürməni, klaviatura və mobil naviqasiyanı, dil və menyu filtrlərini, PDF düymələrinin götürülməsini, 20 menyu şəklinin açılmasını, 269 sətri, axtarışı, filtr və qiymətləri, rusca menyuya birbaşa keçidi, dialoq bağlananda fokusun qaytarılmasını, əlaqə ünvanlarını, qrafik rejimin dəyişməsini əhatə edir.

[Avtomatik ölçü hesabatı](../qa/results/menu-final/responsive-audit-2026-12-23T22-07-32-154Z.md) · [Brauzer testləri](../qa/results/check/checks.json)

Fiziki telefon, ekran oxuyucusu, Vercel-də bulud yerləşdirilməsi və real sifarişin tamamlanması yoxlanmayıb. Avtomatik yoxlamalar tam WCAG uyğunluğunu təsdiqləmir.
