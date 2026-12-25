# مشروع «أرض الأبطال» الاحترافي — Unity 3D (URP) و Unreal Engine 5

تم تأسيس **كلا المسارين الحقيقيين (Step 1 + Step 2)** داخل مستودع GitHub:
[`khaledalabbadicr7-rgb/heroes-world`](https://github.com/khaledalabbadicr7-rgb/heroes-world)

---

## مقارنة سريعة لاختيار المحرك الذي تبدأ فتحه على الكمبيوتر

| المعيار | **Unity 3D (URP)** — `unity/` | **Unreal Engine 5** — `unreal/` |
|---|---|---|
| **الأقرب لأسلوب** | **Genshin Impact** (أنمي فانتازيا زاهي) | **Elden Ring / God of War** (واقعي ملحمي مظلم) |
| **أداء الجوال** | ممتاز وخفيف جداً على أندرويد وآيفون | ممتاز للأجهزة القوية ويحتاج ضبط Scalability |
| **مصدر الشخصيات المجانية** | **VRoid Studio** + **UniVRM** (أنمي 3D رائع!) | **Fab / Paragon** (شخصيات AAA مجانية!) |
| **مصدر الحركات الحقيقية** | **Mixamo** (مجاني) | **Mixamo** / Fab (مجاني) |
| **نظام الهالة والبرق** | `SwordAuraAndLightningVFX.cs` (`TrailRenderer` + `LineRenderer`) | `NS_SwordAura` + `NS_LightningArc` (`Niagara` Beam) |

---

## ما تم بناؤه وجاهز داخل المستودع

### 1. مسار **Unity 3D (URP)** — [`unity/`](./unity)
- [`GameDatabase.cs`](./unity/Assets/HeroesWorld/Scripts/Data/GameDatabase.cs) — الأبطال الثمانية (لوسي، بوسي، لوليتا، ميسا، تيومان، بيدرومين، نويان، سيزن أكروبات) × الأزياء الثلاثة × الأسلحة الثمانية × المراحل الخمس.
- [`CombatController.cs`](./unity/Assets/HeroesWorld/Scripts/Combat/CombatController.cs) — **كومبو 3 ضربات** + **رفع السيف وشحن الضربة الثقيلة (`HeavyRaise` / `HeavySlam`)** + **تفادي بمناعة (`I-Frames`)** + **تجميد لحظي عند الإصابة (`Hitstop`)**.
- [`SwordAuraAndLightningVFX.cs`](./unity/Assets/HeroesWorld/Scripts/Combat/SwordAuraAndLightningVFX.cs) — **هالة السيف المتوهجة** + **شرارة برق متشعبة تنطلق من طرف السيف نحو العدو وتنتقل للأعداء المجاورين**.
- [`ThirdPersonLockOnCamera.cs`](./unity/Assets/HeroesWorld/Scripts/Camera/ThirdPersonLockOnCamera.cs) — كاميرا حرة + **تثبيت الهدف (`Lock-On`)** + منع اختراق الجدران + اهتزاز قتالي.
- [`BossEnemyAI.cs`](./unity/Assets/HeroesWorld/Scripts/AI/BossEnemyAI.cs) — زعماء بمرحلتين قتاليتين وهالة غضب عند 50% صحة.
- [`SaveAndShopManager.cs`](./unity/Assets/HeroesWorld/Scripts/Systems/SaveAndShopManager.cs) و [`MobileCombatHUD.cs`](./unity/Assets/HeroesWorld/Scripts/UI/MobileCombatHUD.cs)
- **الدليل الكامل:** [`UNITY_SETUP_GUIDE.md`](./unity/UNITY_SETUP_GUIDE.md)

### 2. مسار **Unreal Engine 5 (C++)** — [`unreal/`](./unreal)
- [`HeroDataTypes.h`](./unreal/Source/HeroesWorld/Public/HeroDataTypes.h) — جداول بيانات Unreal للأبطال والأزياء والأسلحة.
- [`HeroCombatCharacter.h`](./unreal/Source/HeroesWorld/Public/HeroCombatCharacter.h) / [`HeroCombatCharacter.cpp`](./unreal/Source/HeroesWorld/Private/HeroCombatCharacter.cpp) — كومبو، رفع السيف الثقيل، **هالة السيف و`Niagara` Lightning Beam من `SwordTipSocket` إلى العدو**، تفادي بمناعة، `Lock-On`، و`Hitstop`.
- [`BossAICharacter.h`](./unreal/Source/HeroesWorld/Public/BossAICharacter.h) / [`BossAICharacter.cpp`](./unreal/Source/HeroesWorld/Private/BossAICharacter.cpp) — ذكاء اصطناعي لزعماء المراحل بمرحلة غضب ثانية.
- **الدليل الكامل:** [`UNREAL_SETUP_GUIDE.md`](./unreal/UNREAL_SETUP_GUIDE.md)

---

## الخطوة العملية التالية لك على الكمبيوتر
1. إذا كان هدفك **أندرويد وآيفون بأسلوب Genshin Impact** ← افتح **Unity 6 (URP)** واتّبع [`UNITY_SETUP_GUIDE.md`](./unity/UNITY_SETUP_GUIDE.md) + صمّم أول شخصية (مثلاً **لوسي** أو **تيومان**) في **VRoid Studio** وحمّل حركات السيف من **Mixamo**.
2. إذا كان هدفك **طابع Elden Ring / God of War الواقعي** ← افتح **Unreal Engine 5.4+** واتّبع [`UNREAL_SETUP_GUIDE.md`](./unreal/UNREAL_SETUP_GUIDE.md) وحمّل مجسمات **Paragon** المجانية من **Fab**.
