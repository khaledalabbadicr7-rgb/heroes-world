# دليل تشغيل مشروع **أرض الأبطال** على **Unity 6 (URP)** — أسلوب *Ghost of Tsushima* و *Genshin Impact*

هذا المجلد (`unity/`) مشروع **Unity 6 (6000.0.32f1+)** مكتمل البنية البرمجية (22 سكربت `C#` + شيدر أنمي `URP Toon` + أدوات بناء المشهد و`Animator` والتصدير بضغطة زر + صور الشخصيات الثمانية جاهزة داخل `Assets/HeroesWorld/UI/Art/`).

---

## 1. فتح المشروع وتشغيله في 3 خطوات

1. افتح **Unity Hub** واضغط **Add → Add project from disk** واختر المجلد `unity/` (تثبيت **Unity 6 `6000.0.32f1`** مع وحدتي **Android Build Support** و **iOS Build Support**).
2. بعد فتح المشروع، فعّل وضع الإدخال المزدوج مرة واحدة فقط:
   `Edit → Project Settings → Player → Other Settings → Active Input Handling` ← اختر **`Both`**.
3. من الشريط العلوي داخل Unity اضغط:
   - **`Tools → أرض الأبطال → بناء متحكم الحركات (Animator) تلقائياً`**
   - **`Tools → أرض الأبطال → بناء المشهد الرئيسي الكامل تلقائياً`**
   سيُنشئ المشهد **`Assets/HeroesWorld/Scenes/MainGame.unity`** ويربط جميع الأنظمة والكاميرا ونظام الـ IK والزعيم تلقائياً، ثم اضغط **Play ▶**!

---

## 2. هيكل المشروع الجاهز

| المسار | الوظيفة |
|---|---|
| `Assets/HeroesWorld/Scripts/Animation/GhostMovementAndIKController.cs` | ثبات القدمين وانحناء الركبتين على الأرض والمنحدرات (`Foot & Knee IK`) + ميلان الجسم أثناء الجري والالتفاف + رفع اليدين والسيف عالياً (`Two-Hand Raise IK`) + انحناء التسلل + تحية الساموراي (`Bow`) + التفات الرأس نحو العدو |
| `Assets/HeroesWorld/Scripts/Animation/AnimatorIKRelay.cs` | ربط تلقائي لحدث `OnAnimatorIK` من مجسم البطل (VRoid/Mixamo) إلى نظام الـ IK عند التبديل بين الأبطال |
| `Assets/HeroesWorld/Scripts/Combat/CombatController.cs` | مشي وجري وتسلل (`Crouch`) بتسارع وتباطؤ طبيعي + كومبو 3 ضربات + رفع السيف والضربة الأرضية الصاعقة + **الركلة الإعصارية (`Typhoon Kick`)** + التفادي + `Hitstop` + تحية الساموراي + خطوات جانبية (`Strafe`) أثناء تثبيت الهدف |
| `Assets/HeroesWorld/Scripts/Combat/SwordAuraAndLightningVFX.cs` | هالة السيف + أثر النصل (`TrailRenderer`) + شرارات برق متشعبة تنطلق من السيف إلى العدو والأعداء المجاورين |
| `Assets/HeroesWorld/Scripts/Camera/ThirdPersonLockOnCamera.cs` | كاميرا منظور ثالث 360° + تثبيت الهدف (`Lock-On`) + منع اختراق الجدران + اهتزاز الضربات |
| `Assets/HeroesWorld/Scripts/Heroes/HeroRosterAndStyleManager.cs` | تبديل حي بين الأبطال الـ8 والأزياء الـ3 والأسلحة الـ8 وربط `Animator` تلقائياً عند كل تبديل |
| `Assets/HeroesWorld/Scripts/AI/SmallEnemyAI.cs` و `BossEnemyAI.cs` | ذكاء اصطناعي للوحوش الصغيرة والزعماء بمرحلتين قتاليتين ودوائر تحذير أرضية (آمن حتى قبل خبز `NavMesh`) |
| `Assets/HeroesWorld/Scripts/World/` | العالم المفتوح (القرية الآمنة + نافورة الشفاء + 4 مناطق حيوية)، تقدم المراحل الـ5، صناديق الكنوز، والعملات/بلورات القوة |
| `Assets/HeroesWorld/Scripts/Systems/SaveAndShopManager.cs` | حفظ تلقائي `JSON` + نظام عملات/خبرة ورفع مستوى + متجر أسلحة وجرعات وترقيات الدرع/الحذاء/التميمة |
| `Assets/HeroesWorld/Scripts/Audio/AudioManager.cs` | مدير المؤثرات الصوتية والموسيقى (ينشئ `AudioSource` تلقائياً) |
| `Assets/HeroesWorld/Scripts/UI/` | عصا التحكم اللمسية (`VirtualJoystick`)، سحب الكاميرا (`CameraOrbitDragZone`)، واجهة القتال (`MobileCombatHUD`)، وواجهة الأبطال والمتجر والترقيات (`ShopAndHeroSelectUI`) |
| `Assets/HeroesWorld/Shaders/HeroesWorldToon.shader` | شيدر أنمي `URP Toon Cel Shader` بظلال ثنائية ناعمة + إضاءة حافة (`Rim Light`) + توهّج `HDR Emission` |
| `Assets/HeroesWorld/Editor/` | `HeroesAnimatorControllerBuilder.cs` + `HeroesWorldSceneBuilder.cs` + `MobileBuildPipeline.cs` |
| `Assets/HeroesWorld/UI/Art/` | صور الأبطال الثمانية (`hero_*.png`) وخلفية القائمة (`bg_menu.jpg`) والأيقونة (`icon.jpg`) |

---

## 3. الأبطال الثمانية والأزياء الثلاثة (VRoid Studio مجاني)

أنشئ المجسمات بأسلوب أنمي فانتازيا في **VRoid Studio** وصدّرها بصيغة **`.vrm`** ثم استوردها عبر إضافة **UniVRM** (تفعّل `MToon Shader` وفيزياء الشعر والعباءة تلقائياً) واسحبها داخل `HeroRosterAndStyleManager` بنفس المعرّفات:

- **البطلات (4):** لوسي (`lucy`)، بوسي (`bousy`)، لوليتا (`lolita`)، ميسا (`misa`)
- **الأبطال (4):** تيومان (`teoman`)، بيدرومين (`bedromen`)، نويان (`noyan`)، سيزن أكروبات (`sezen`)
- **الأزياء لكل بطل (3):** ريفي (`Rural`)، متمدن (`Urban`)، قروي (`Villager`)

---

## 4. الحركات الطبيعية مثل *Ghost of Tsushima* (Mixamo مجاني)

حمّل الحركات التالية من [mixamo.com](https://www.mixamo.com) بصيغة **`FBX for Unity` (Without Skin)**، غيّر `Rig → Animation Type` إلى **`Humanoid`**، ثم اسحبها إلى الحالات الجاهزة داخل **`Assets/HeroesWorld/Animations/HeroesWorldAnimator.controller`**:

| الحالة في Animator | الحركة المقترحة من Mixamo |
|---|---|
| `Locomotion (Idle-Walk-Run-Sprint)` | Blend Tree 1D على `MoveSpeed`: `Sword And Shield Idle` → `Walk` → `Run` → `Fast Run / Sprint` |
| `CrouchStance (Stealth-KneeBend)` | `Crouch Idle` / `Crouched Sneaking` (انحناء الركبة والتسلل) |
| `Combo1_Slash` / `Combo2_CrossSlash` / `Combo3_SpinThunder` | `Sword And Shield Slash` / `Great Sword Slash` / `Great Sword Spin Attack` |
| `HeavyRaise_TwoHandsUp` | `Sword And Shield Power Up` (رفع اليدين والسيف عالياً) |
| `HeavySlam_Downward` | `Standing Melee Attack Downward` أو `Great Sword High Spin Attack` |
| `TyphoonKick` | `Roundhouse Kick` أو `Mma Kick` (الركلة الإعصارية) |
| `DodgeRoll_Step` | `Sprinting Forward Roll` أو `Standing Dive Forward` |
| `SamuraiBow_Respect` | `Bowing` (انحناء تحية الساموراي) |
| `HitReact` / `Die` | `Sword And Shield Impact` / `Sword And Shield Death` |

**اختصارات التجربة على الكمبيوتر (قبل لمس الجوال):**
- `WASD` / الأسهم: مشي واتجاه حسب الكاميرا
- `Ctrl`: تبديل الجري السريع (`Sprint`)
- `C`: تبديل انحناء التسلل وثني الركبتين (`Crouch`)
- `B`: تحية الانحناء (`Bow`)
- `Left Click`: كومبو 3 ضربات بالسيف مع البرق
- `E` (استمر ثم اترك): رفع اليدين والسيف وشحن الضربة الصاعقة
- `K`: الركلة الإعصارية (`Typhoon Kick`)
- `Shift`: تفادي سريع مع لحظة مناعة (`Dodge`)

---

## 5. التصدير لـ Google Play و Apple App Store

من القائمة العلوية **`Tools → أرض الأبطال →`**:
- **Android APK للتجربة:** `تصدير Android APK للتجربة` → `Builds/Android/HeroesWorld.apk`
- **Google Play AAB للنشر (IL2CPP + ARM64):** `تصدير Google Play AAB (للنشر)` → `Builds/Android/HeroesWorld.aab`
- **iOS Xcode للآيفون:** `تصدير مشروع iOS Xcode (لآيفون)` → `Builds/iOS/XcodeProject` (افتحه على Mac / Xcode أو Unity Cloud Build / Codemagic للتوقيع والرفع إلى TestFlight و App Store).
