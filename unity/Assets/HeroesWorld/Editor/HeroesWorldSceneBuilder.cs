#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;
using HeroesWorld.Combat;
using HeroesWorld.Camera;
using HeroesWorld.AI;
using HeroesWorld.Systems;
using HeroesWorld.Audio;
using HeroesWorld.World;
using HeroesWorld.Heroes;
using HeroesWorld.UI;
using HeroesWorld.Animation;

namespace HeroesWorld.Editor
{
    /// <summary>
    /// أداة بناء المشهد الرئيسي بضغطة زر واحدة داخل Unity Editor:
    /// Tools -> أرض الأبطال -> بناء المشهد الرئيسي الكامل تلقائياً
    /// </summary>
    public static class HeroesWorldSceneBuilder
    {
        public const string MainScenePath = "Assets/HeroesWorld/Scenes/MainGame.unity";

        [MenuItem("Tools/أرض الأبطال/بناء المشهد الرئيسي الكامل تلقائياً")]
        public static void BuildMainScene()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);

            // إنشاء أو تحميل متحكم الحركات (Animator Controller) مع IK Pass
            var animController = AssetDatabase.LoadAssetAtPath<RuntimeAnimatorController>(HeroesAnimatorControllerBuilder.ControllerPath);
            if (animController == null)
                animController = HeroesAnimatorControllerBuilder.BuildAnimatorController();

            // خامة Toon أنمي تجريبية إن وُجد الشيدر
            Shader toonShader = Shader.Find("HeroesWorld/URP Toon Cel Shader");
            Material CreateToonMat(Color color, Color shadowTint)
            {
                var mat = new Material(toonShader != null ? toonShader : Shader.Find("Universal Render Pipeline/Lit"));
                if (mat.HasProperty("_BaseColor")) mat.SetColor("_BaseColor", color);
                if (mat.HasProperty("_ShadowColor")) mat.SetColor("_ShadowColor", shadowTint);
                return mat;
            }

            // 1. الإضاءة والضباب
            var sun = GameObject.Find("Directional Light");
            Light sunLight = sun != null ? sun.GetComponent<Light>() : null;
            if (sunLight != null)
            {
                sunLight.color = new Color(1f, 0.90f, 0.72f);
                sunLight.intensity = 1.65f;
                sunLight.shadows = LightShadows.Soft;
                sun.transform.rotation = Quaternion.Euler(46f, -35f, 0f);
            }

            // 2. أرضية العالم المفتوح (4 مناطق حيوية + القرية الآمنة بالوسط)
            GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "OpenWorldGround";
            ground.transform.localScale = new Vector3(18f, 1f, 18f);
            ground.GetComponent<Renderer>().sharedMaterial = CreateToonMat(new Color(0.32f, 0.52f, 0.30f), new Color(0.18f, 0.28f, 0.22f));

            GameObject fountain = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            fountain.name = "SanctuaryHealingFountain";
            fountain.transform.position = new Vector3(0f, 0.45f, 0f);
            fountain.transform.localScale = new Vector3(6f, 0.45f, 6f);
            fountain.GetComponent<Renderer>().sharedMaterial = CreateToonMat(new Color(0.30f, 0.76f, 0.92f), new Color(0.15f, 0.35f, 0.52f));

            // 3. الأنظمة المركزية (Save, Audio, Biomes, StageFlow)
            GameObject managers = new("GameManagers");
            managers.AddComponent<SaveAndShopManager>();
            managers.AddComponent<AudioManager>();
            var biomeMgr = managers.AddComponent<OpenWorldBiomeManager>();
            managers.AddComponent<StageFlowManager>();

            // 4. البطل مع السيف وهالة البرق + نظام الحركات والـ IK (Ghost of Tsushima)
            GameObject player = new("HeroPlayer");
            player.transform.position = new Vector3(0f, 0.1f, 9f);
            var cc = player.AddComponent<CharacterController>();
            cc.height = 1.85f;
            cc.center = new Vector3(0f, 0.95f, 0f);
            var combat = player.AddComponent<CombatController>();
            var ikCtrl = player.AddComponent<GhostMovementAndIKController>();
            var roster = player.AddComponent<HeroRosterAndStyleManager>();

            GameObject modelHolder = new("ModelContainer");
            modelHolder.transform.SetParent(player.transform, false);
            GameObject weaponSocket = new("RightHandWeaponSocket");
            weaponSocket.transform.SetParent(modelHolder.transform, false);
            weaponSocket.transform.localPosition = new Vector3(0.42f, 1.15f, 0.28f);

            // نقاط رفع اليدين عالياً أثناء الشحن الثقيل (Two-Hand Raise IK)
            GameObject raiseRight = new("RaiseRightHandIKTarget");
            raiseRight.transform.SetParent(player.transform, false);
            raiseRight.transform.localPosition = new Vector3(0.22f, 2.15f, 0.18f);
            GameObject raiseLeft = new("RaiseLeftHandIKTarget");
            raiseLeft.transform.SetParent(player.transform, false);
            raiseLeft.transform.localPosition = new Vector3(0.04f, 2.02f, 0.15f);

            // مجسم مؤقت واضح للبطل حتى يتم سحب ملف VRoid (.vrm)
            GameObject placeholderHero = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            placeholderHero.name = "TempHeroPlaceholder_ReplaceWithVRoid";
            placeholderHero.transform.SetParent(modelHolder.transform, false);
            placeholderHero.transform.localPosition = new Vector3(0f, 0.95f, 0f);
            Object.DestroyImmediate(placeholderHero.GetComponent<Collider>());
            placeholderHero.GetComponent<Renderer>().sharedMaterial = CreateToonMat(new Color(0.20f, 0.65f, 0.96f), new Color(0.12f, 0.24f, 0.45f));

            // نقطة طرف السيف + TrailRenderer + PointLight
            GameObject swordTip = new("SwordTip");
            swordTip.transform.SetParent(weaponSocket.transform, false);
            swordTip.transform.localPosition = new Vector3(0.2f, 0.2f, 1.1f);
            var trail = swordTip.AddComponent<TrailRenderer>();
            trail.time = 0.22f;
            trail.startWidth = 0.42f;
            trail.endWidth = 0.0f;
            trail.emitting = false;
            var auraLight = swordTip.AddComponent<Light>();
            auraLight.type = LightType.Point;
            auraLight.range = 6f;
            auraLight.intensity = 0f;
            var vfx = player.AddComponent<SwordAuraAndLightningVFX>();

            // 5. الكاميرا بمنظور ثالث وتثبيت الهدف
            var camObj = UnityEngine.Camera.main != null ? UnityEngine.Camera.main.gameObject : new GameObject("Main Camera");
            var orbitCam = camObj.AddComponent<ThirdPersonLockOnCamera>();

            // 6. وحش زعيم أولي
            GameObject bossObj = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            bossObj.name = "Boss_CrimsonDragonLord";
            bossObj.transform.position = new Vector3(0f, 2f, -14f);
            bossObj.transform.localScale = new Vector3(2.2f, 2.2f, 2.2f);
            bossObj.GetComponent<Renderer>().sharedMaterial = CreateToonMat(new Color(0.76f, 0.16f, 0.14f), new Color(0.32f, 0.06f, 0.08f));
            bossObj.AddComponent<UnityEngine.AI.NavMeshAgent>();
            var bossAi = bossObj.AddComponent<BossEnemyAI>();

            GameObject decal = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            decal.name = "SlamWarningDecal";
            decal.transform.SetParent(bossObj.transform, false);
            decal.transform.localPosition = new Vector3(0f, -0.88f, 0f);
            decal.transform.localScale = new Vector3(6f, 0.02f, 6f);
            Object.DestroyImmediate(decal.GetComponent<Collider>());
            decal.SetActive(false);

            // 7. كنز تجريبي
            GameObject chest = GameObject.CreatePrimitive(PrimitiveType.Cube);
            chest.name = "TreasureChest_Demo";
            chest.transform.position = new Vector3(7f, 0.5f, 5f);
            chest.GetComponent<Renderer>().sharedMaterial = CreateToonMat(new Color(0.95f, 0.72f, 0.18f), new Color(0.46f, 0.28f, 0.08f));
            chest.AddComponent<TreasureChest>();

            // 8. واجهة اللمس (Canvas + MobileCombatHUD + ShopAndHeroSelectUI + EventSystem)
            GameObject canvasGo = new("MobileHUDCanvas");
            var canvas = canvasGo.AddComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            canvasGo.AddComponent<CanvasScaler>().uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            canvasGo.AddComponent<GraphicRaycaster>();
            var hud = canvasGo.AddComponent<MobileCombatHUD>();
            var shopUi = canvasGo.AddComponent<ShopAndHeroSelectUI>();

            if (Object.FindFirstObjectByType<EventSystem>() == null)
            {
                GameObject esGo = new("EventSystem");
                esGo.AddComponent<EventSystem>();
                esGo.AddComponent<StandaloneInputModule>();
            }

            // 9. ربط جميع المراجع تلقائياً عبر SerializedObject
            WireRef(vfx, "swordTip", swordTip.transform);
            WireRef(vfx, "swordTrail", trail);
            WireRef(vfx, "swordAuraLight", auraLight);

            WireRef(ikCtrl, "modelRoot", modelHolder.transform);
            WireRef(ikCtrl, "raiseLeftHandTarget", raiseLeft.transform);
            WireRef(ikCtrl, "raiseRightHandTarget", raiseRight.transform);

            WireRef(combat, "ikController", ikCtrl);
            WireRef(combat, "cameraTransform", camObj.transform);
            WireRef(combat, "weaponHitOrigin", swordTip.transform);
            WireRef(combat, "swordVfx", vfx);
            SetLayerMaskAll(combat, "enemyLayer");

            WireRef(roster, "modelContainer", modelHolder.transform);
            WireRef(roster, "rightHandWeaponSocket", weaponSocket.transform);
            WireRef(roster, "playerCombat", combat);
            WireRef(roster, "sharedAnimatorController", animController);

            WireRef(orbitCam, "followTarget", player.transform);
            WireRef(orbitCam, "playerCombat", combat);
            SetLayerMaskAll(orbitCam, "enemyLayer");

            WireRef(biomeMgr, "sunLight", sunLight);
            WireRef(biomeMgr, "player", player.transform);
            WireRef(biomeMgr, "playerCombat", combat);
            WireRef(biomeMgr, "villageFountain", fountain.transform);

            WireRef(bossAi, "slamWarningDecal", decal);

            WireRef(hud, "player", combat);
            WireRef(hud, "orbitCamera", orbitCam);
            WireRef(hud, "activeBoss", bossAi);

            WireRef(shopUi, "rosterManager", roster);

            // 10. حفظ المشهد وإضافته تلقائياً إلى Build Settings
            System.IO.Directory.CreateDirectory("Assets/HeroesWorld/Scenes");
            EditorSceneManager.SaveScene(scene, MainScenePath);
            EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(MainScenePath, true) };
            Debug.Log($"[أرض الأبطال] تم إنشاء المشهد الرئيسي وربط جميع الأنظمة ونظام IK في: {MainScenePath}");
        }

        private static void WireRef(Object target, string propertyName, Object value)
        {
            if (target == null || value == null) return;
            var so = new SerializedObject(target);
            var prop = so.FindProperty(propertyName);
            if (prop != null)
            {
                prop.objectReferenceValue = value;
                so.ApplyModifiedPropertiesWithoutUndo();
            }
        }

        private static void SetLayerMaskAll(Object target, string propertyName)
        {
            if (target == null) return;
            var so = new SerializedObject(target);
            var prop = so.FindProperty(propertyName);
            if (prop != null)
            {
                // Layer 0 (Default) excluded unless user creates Enemy layer; default to Default|Enemy safely via Everything (-1)
                prop.intValue = LayerMask.GetMask("Enemy");
                if (prop.intValue == 0) prop.intValue = ~0;
                so.ApplyModifiedPropertiesWithoutUndo();
            }
        }
    }
}
#endif
