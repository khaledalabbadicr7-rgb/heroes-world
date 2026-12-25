# دليل تشغيل مشروع **أرض الأبطال** على Unreal Engine 5 — جودة *Elden Ring* و *God of War*

هذا المجلد يحتوي على **نواة كود `C++` جاهزة** لبناء لعبة أكشن RPG ثلاثية الأبعاد واقعية وملحمية داخل **Unreal Engine 5.4+** للنشر على الجوال (**Android / iOS**) أو الكمبيوتر.

---

## 1. إعداد المشروع في Unreal Engine 5
1. حمّل **Epic Games Launcher** وثبّت **Unreal Engine 5.4+** مع **Android SDK / NDK** (أو Xcode على Mac لـ iOS).
2. أنشئ مشروع **Third Person C++** باسم **`HeroesWorld`**.
3. اضبط الجودة للهاتف عبر: `Project Settings -> Platforms -> Android/iOS -> Scalability` (واستخدم **Forward Shading** أو **Mobile Deferred** للأداء الثابت 60 FPS).
4. انسخ الملفات من `Source/HeroesWorld/` إلى مشروعك، ثم أضف `"Niagara"` داخل `PublicDependencyModuleNames` في ملف `HeroesWorld.Build.cs`.
5. اضغط **Generate Visual Studio Project Files** ثم اعمل **Build**.

---

## 2. الشخصيات، السيوف، والبيئات الواقعية (مجاناً عبر Fab)
من متجر **Fab** الرسمي داخل Unreal Engine 5:
- **أبطال وفرسان ودروع:** `Paragon` characters (مجانية بالكامل من Epic Games بجودة AAA حقيقية!) أو شخصيات من **VRoid Studio** (أسلوب أنمي *Genshin Impact*).
- **حركات سيوف وكومبو:** **Mixamo** (`Sword Slash`, `Heavy Attack`, `Dodge Roll`) أو حزم `Sword Combat Animations` من Fab.
- **العالم المفتوح:** بيئات **Quixel Megascans** (صخور، أشجار، أطلال، رمال، بركان) مع إضاءة الغروب الدرامية.

---

## 3. إنشاء **هالة السيف + شرارة البرق (`Niagara`)**
اربط نظام **`LightningArcSystem`** في `AHeroCombatCharacter` بهذه الخطوات داخل **Niagara**:
1. أنشئ **Empty Niagara System** باسم `NS_LightningArc`.
2. أضف **Ribbon Renderer** (أو Beam Emitter) واربط نقطتي البداية والنهاية بمتغيرين:
   - **`User.BeamStart`** ← موقع `SwordTipSocket` على نصل السيف!
   - **`User.BeamEnd`** ← موقع العدو المصاب!
   - **`User.BoltColor`** ← لون الشرارة/الهالة حسب السلاح!
3. أضف وحدة **`Jitter Position`** لتتشعّب الشرارة مثل البرق الحقيقي وتومض لـ `0.15s`.
4. بالنسبة لـ **هالة السيف (`SwordAuraComponent`)**: أنشئ `NS_SwordAura` بـ `Ribbon` متصل بـ `SwordTipSocket` و`SwordBaseSocket` واربط شدته بـ **`User.AuraIntensity`** (تزداد تلقائياً أثناء رفع السيف `StartHeavySwordRaise()`!).
5. أضف **Socket** باسم **`SwordTipSocket`** على عظم اليد/السيف في هيكل الشخصية.

---

## 4. أزرار الجوال والربط بالـ Blueprint
اربط أزرار الواجهة (`UMG Widget`) مباشرة بدوال `AHeroCombatCharacter` المعلّمة بـ `BlueprintCallable`:
- زر **هجوم / كومبو:** `TriggerLightComboAttack()`
- زر **رفع السيف (ضغط مطوّل):** `StartHeavySwordRaise()` ← وعند الإفلات `ReleaseHeavySwordSlam()`
- زر **دحرجة وتفادي:** `TriggerDodgeRoll()`
- زر **تثبيت الكاميرا على الزعيم:** `ToggleLockOn()`
- متابعة صحة الزعيم (`ABossAICharacter`) عبر `CurrentHp / MaxHp` ومرحلة الغضب الثانية عند 50%.

---

## 5. التصدير إلى Google Play و App Store
- **Android:** `Platforms -> Android -> Package Project -> Shipping` ← اختر **Generate AAB** مع مفتاح Keystore ثابت.
- **iOS:** على **Mac / Xcode** عبر `Platforms -> iOS -> Package Project` ← ارفع عبر **TestFlight** ثم **App Store Connect**.
