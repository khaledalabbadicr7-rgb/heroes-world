# دليل تشغيل مشروع **أرض الأبطال** على Unity 3D (URP) — جودة *Genshin Impact*

هذا المجلد يحتوي على **نواة البرمجة الاحترافية الكاملة (`C#`)** جاهزة للدمج مع مجسمات وحركات 3D حقيقية داخل **Unity 2022.3 LTS** أو **Unity 6 (URP 3D)** للنشر على **Google Play** و **Apple App Store**.

---

## 1. إعداد المشروع في Unity Hub (10 دقائق)
1. حمّل **Unity Hub** (مجاني للأفراد).
2. ثبّت **Unity 6** (أو `2022.3 LTS`) مع إضافة وحدتي:
   - `Android Build Support` (مع SDK/NDK/OpenJDK)
   - `iOS Build Support` (لبناء الآيفون على Mac)
3. أنشئ مشروعاً جديداً بقالب **3D (URP - Universal Render Pipeline)**.
4. انسخ المجلد `Assets/HeroesWorld/` بالكامل من هنا إلى داخل `Assets/` في مشروعك الجديد.

---

## 2. الشخصيات الثمانية بجودة أنمي حقيقية (مجاناً عبر VRoid Studio)
1. حمّل برنامج **VRoid Studio** (مجاني) لإنشاء الشخصيات الثمانية بأسلوب أنمي فانتازيا قريب من *Genshin Impact*:
   - **بطلات:** لوسي (`lucy`), بوسي (`bousy`), لوليتا (`lolita`), ميسا (`misa`)
   - **أبطال:** تيومان (`teoman`), بيدرومين (`bedromen`), نويان (`noyan`), سيزن أكروبات (`sezen`)
2. لكل شخصية اصنع 3 أزياء (أو غيّر خامات الملابس) للـ **ريفي**، **متمدن**، و**قروي**.
3. صدّر كل شخصية بصيغة **`.vrm`**.
4. داخل Unity، ثبّت إضافة **UniVRM** (مجانية من GitHub) واستورد ملفات `.vrm` — ستحصل تلقائياً على:
   - خامة أنمي **MToon Shader** (نفس أسلوب تظليل *Genshin Impact*!)
   - فيزياء حركة **الشعر والعباءة والأشرطة (`SpringBone`)**!

---

## 3. حركات القتال الحقيقية (مجاناً عبر Mixamo)
ادخل إلى [mixamo.com](https://www.mixamo.com) وحمّل الحركات التالية بصيغة **`FBX for Unity` (Without Skin)**:
- **الجري والوقوف:** `Sword And Shield Idle`, `Sword And Shield Run`
- **كومبو 3 ضربات:** `Sword And Shield Slash`, `Great Sword Slash`, `Great Sword Spin Attack`
- **رفع السيف وشحن الضربة الثقيلة:** `Sword And Shield Power Up` (كـ `HeavyRaise`) ← `Great Sword High Spin Attack` أو `Standing Melee Attack Downward` (كـ `HeavySlam`)
- **التفادي والدحرجة:** `Standing Dive Forward` أو `Sprinting Forward Roll`
- **الزعيم:** `Mutant Roaring`, `Mutant Swiping`, `Mutant Jumping Attack` (للضربة الأرضية), `Mutant Dying`

بعد استيرادها، غيّر `Rig -> Animation Type` إلى **`Humanoid`**، وأضفها داخل `Animator Controller` بالأسماء المطابقة في `CombatController.cs`:
- Parameters: `MoveSpeed` (Float), `ComboStep` (Int), `Attack` (Trigger), `HeavyRaise` (Bool), `HeavySlam` (Trigger), `Dodge` (Trigger).

---

## 4. هالة السيف + شرارات البرق المتشعبة (VFX)
أضف السكربت **`SwordAuraAndLightningVFX.cs`** على البطل، واربط الحقول التالية:
1. أنشئ `Empty GameObject` باسم **`SwordTip`** عند طرف نصل السيف تماماً.
2. أضف مكوّن **`Trail Renderer`** على `SwordTip` بوقت `0.22s` وعرض متدرّج من `0.45` إلى `0` مع خامة **`URP/Particles/Unlit` (Additive)**.
3. أضف **`Point Light`** صغيرة عند `SwordTip` لإضاءة الدرع والوجه أثناء التلويح بالسيف.
4. فعّل **`Bloom`** داخل **URP Global Volume** (`Threshold: 1.0`, `Intensity: 0.65`) — هذا ما يعطي التوهّج السينمائي للبرق وهالة السيف!

---

## 5. البيئات والوحوش (Unity Asset Store)
ابحث عن الحزم المجانية / المناسبة داخل **Unity Asset Store**:
- `Stylized Village / Fantasy Forest Environment` (للقرية والسهول الخضراء)
- `Desert Ruins Pack` (للصحراء الذهبية)
- `Dragon Boss / Dark Knight` (للزعماء والوحوش)
- `Unity Input System` + `Joystick Pack` (لربط عصا التحكم باللمس بـ `CombatController.SetMoveInput()`).

---

## 6. النشر على Google Play و Apple App Store
- **Google Play:** `File -> Build Settings -> Android -> Switch Platform` ← فعّل `Build App Bundle (Google Play)` ← أنشئ **Keystore** ثابتاً واحفظه بمكان آمن ← صدّر ملف **`.aab`**.
- **Apple App Store:** `Switch Platform -> iOS` ← صدّر مشروع Xcode ← افتحه على **Mac / Xcode** أو خدمة **Unity Cloud Build / Codemagic** ← وقّعه بحساب Apple Developer (`\$99/سنة`) وارفعه عبر **TestFlight**.
