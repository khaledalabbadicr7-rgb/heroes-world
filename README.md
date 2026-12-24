<div align="center">
  <img src="./icon.jpg" width="128" height="128" alt="أيقونة أرض الأبطال" style="border-radius:24px" />
  <h1>⚔️ أرض الأبطال (Land of Heroes)</h1>
  <p>لعبة أكشن ومغامرات عربية كاملة للجوال (Android & iOS) والكمبيوتر — 8 أبطال × 3 أزياء، 5 مراحل مع زعماء، عالم مفتوح، متجر أسلحة، ونسخة تأسيسية على Godot 4.</p>
</div>

---

## 🎮 العب الآن على جوالك (آيفون أو أندرويد)

- **الرابط المباشر (تطبيق ويب PWA يعمل بدون إنترنت):**
  [https://khaledalabbadicr7-rgb.github.io/heroes-world/](https://khaledalabbadicr7-rgb.github.io/heroes-world/)
  - **آيفون (Safari):** افتح الرابط ← زر المشاركة ← **إضافة إلى الشاشة الرئيسية**
  - **أندرويد (Chrome):** افتح الرابط ← القائمة ← **تثبيت التطبيق**
- **تحميل تطبيق أندرويد مباشرة (`APK`):**
  من صفحة الإصدارات (**Releases**) داخل المستودع، حمّل ملف `app-debug.apk` وثبّته على أي هاتف أندرويد.

---

## ✨ أبرز المميزات
- **الأبطال (8 شخصيات):**
  - **بطلات:** لوسي، بوسي، لوليتا، ميسا
  - **أبطال:** تيومان، بيدرومين، نويان، سيزن أكروبات
- **الأزياء (3 لكل بطل):** ريفي 🌾 • متمدن 🏙️ • قروي 🏡
- **وضع المراحل:** 5 مراحل متدرجة ينتهي كل منها بزعيم مميز
- **وضع العالم المفتوح:** قرية آمنة بشفاء مجاني، 4 مناطق حيوية، نقاط قوة، صناديق كنوز، خريطة مصغّرة، وزعيمين متجولين
- **متجر الأسلحة والتطوير:** 8 أسلحة مختلفة المظهر والتأثير + ترقيات الدرع والحذاء والقوة وجرعات الشفاء
- **تحكم باللمس المتعدد** مع مؤثرات صوتية مدمجة وحفظ تلقائي

---

## 📁 محتويات المستودع
| المسار | الوصف |
|---|---|
| [`www/`](./www) | اللعبة الكاملة + `manifest.json` + `sw.js` + أيقونات PWA |
| [`android/`](./android) | مشروع Android Studio جاهز لبناء APK / AAB |
| [`ios/`](./ios) | مشروع Xcode جاهز للبناء على macOS / App Store |
| [`godot/`](./godot) | المشروع التأسيسي الكامل على **Godot 4** للتطوير المستقبلي |
| [`ROADMAP.md`](./ROADMAP.md) | خطة الـ 12 أسبوعاً ومتطلبات النشر على Google Play و App Store |
| [`PRIVACY_POLICY_TEMPLATE.md`](./PRIVACY_POLICY_TEMPLATE.md) | نموذج سياسة الخصوصية المطلوب للمتاجر |
| [`.github/workflows/build-mobile.yml`](./.github/workflows/build-mobile.yml) | نشر تلقائي لـ GitHub Pages + بناء Android APK + فحص بناء iOS |

---

## 🛠️ أوامر البناء للمطورين
```bash
npm install
npx cap sync

# Android (APK للتجربة / AAB لجوجل بلاي)
cd android
./gradlew assembleDebug
./gradlew bundleRelease

# iOS (يتطلب macOS + Xcode)
npx cap open ios
```
