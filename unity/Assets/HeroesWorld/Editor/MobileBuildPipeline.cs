#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace HeroesWorld.Editor
{
    /// <summary>
    /// تصدير التطبيق بضغطة زر لمتاجر Google Play (AAB / APK) و Apple App Store (iOS Xcode Project).
    /// </summary>
    public static class MobileBuildPipeline
    {
        private static readonly string[] Scenes = { HeroesWorldSceneBuilder.MainScenePath };

        private static void EnsureSceneExists()
        {
            if (!File.Exists(HeroesWorldSceneBuilder.MainScenePath))
            {
                HeroesWorldSceneBuilder.BuildMainScene();
            }
        }

        private static void ApplyCommonAndroidSettings(bool forPlayStore)
        {
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, "com.heroesworld.game");
            PlayerSettings.productName = "أرض الأبطال";
            PlayerSettings.bundleVersion = "1.0.0";
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel24;
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.LandscapeLeft;
            if (forPlayStore)
            {
                PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
                PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            }
        }

        [MenuItem("Tools/أرض الأبطال/تصدير Android APK للتجربة")]
        public static void BuildAndroidApk()
        {
            EnsureSceneExists();
            EditorUserBuildSettings.buildAppBundle = false;
            ApplyCommonAndroidSettings(false);
            Directory.CreateDirectory("Builds/Android");

            var report = BuildPipeline.BuildPlayer(Scenes, "Builds/Android/HeroesWorld.apk", BuildTarget.Android, BuildOptions.None);
            Debug.Log($"Android APK Build: {report.summary.result}");
        }

        [MenuItem("Tools/أرض الأبطال/تصدير Google Play AAB (للنشر)")]
        public static void BuildAndroidAab()
        {
            EnsureSceneExists();
            EditorUserBuildSettings.buildAppBundle = true;
            ApplyCommonAndroidSettings(true);
            Directory.CreateDirectory("Builds/Android");

            var report = BuildPipeline.BuildPlayer(Scenes, "Builds/Android/HeroesWorld.aab", BuildTarget.Android, BuildOptions.None);
            Debug.Log($"Google Play AAB Build: {report.summary.result}");
        }

        [MenuItem("Tools/أرض الأبطال/تصدير مشروع iOS Xcode (لآيفون)")]
        public static void BuildIosXcode()
        {
            EnsureSceneExists();
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.iOS, "com.heroesworld.game");
            PlayerSettings.productName = "أرض الأبطال";
            PlayerSettings.bundleVersion = "1.0.0";
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.LandscapeLeft;
            Directory.CreateDirectory("Builds/iOS");

            var report = BuildPipeline.BuildPlayer(Scenes, "Builds/iOS/XcodeProject", BuildTarget.iOS, BuildOptions.None);
            Debug.Log($"iOS Xcode Build: {report.summary.result}");
        }
    }
}
#endif
