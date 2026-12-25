#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.Animations;
using UnityEngine;

namespace HeroesWorld.Editor
{
    /// <summary>
    /// مولّد متحكم الحركات (Animator Controller) بضغطة زر واحدة بأسلوب Ghost of Tsushima:
    /// Tools -> أرض الأبطال -> بناء متحكم الحركات (Animator) تلقائياً
    /// ينشئ كل الحالات والبارامترات (المشي، الجري، التسلل وانحناء الركبة، رفع اليدين والسيف، الركلة الإعصارية، التحية، التفادي، الكومبو).
    /// </summary>
    public static class HeroesAnimatorControllerBuilder
    {
        public const string ControllerPath = "Assets/HeroesWorld/Animations/HeroesWorldAnimator.controller";

        [MenuItem("Tools/أرض الأبطال/بناء متحكم الحركات (Animator) تلقائياً")]
        public static AnimatorController BuildAnimatorController()
        {
            Directory.CreateDirectory("Assets/HeroesWorld/Animations");
            var controller = AnimatorController.CreateAnimatorControllerAtPath(ControllerPath);

            // تفعيل IK Pass على الطبقة الأساسية حتى تعمل Foot/Knee IK و Hand Raise IK تلقائياً!
            var layers = controller.layers;
            layers[0].iKPass = true;
            controller.layers = layers;

            // 1. جميع البارامترات المطابقة لـ CombatController و GhostMovementAndIKController
            controller.AddParameter("MoveSpeed", AnimatorControllerParameterType.Float);
            controller.AddParameter("StrafeX", AnimatorControllerParameterType.Float);
            controller.AddParameter("StrafeZ", AnimatorControllerParameterType.Float);
            controller.AddParameter("TurnRate", AnimatorControllerParameterType.Float);
            controller.AddParameter("ComboStep", AnimatorControllerParameterType.Int);
            controller.AddParameter("Attack", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("HeavyRaise", AnimatorControllerParameterType.Bool);
            controller.AddParameter("HeavySlam", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Kick", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Dodge", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Crouch", AnimatorControllerParameterType.Bool);
            controller.AddParameter("Sprint", AnimatorControllerParameterType.Bool);
            controller.AddParameter("Bow", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("HitReact", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Die", AnimatorControllerParameterType.Trigger);

            var sm = controller.layers[0].stateMachine;

            // 2. الحالات الأساسية (اسحب ملفات Mixamo Humanoid .fbx إلى خانة Motion لكل حالة)
            var locomotion = sm.AddState("Locomotion (Idle-Walk-Run-Sprint)", new Vector3(260, 120, 0));
            var crouch = sm.AddState("CrouchStance (Stealth-KneeBend)", new Vector3(260, 220, 0));
            var combo1 = sm.AddState("Combo1_Slash", new Vector3(560, 0, 0));
            var combo2 = sm.AddState("Combo2_CrossSlash", new Vector3(560, 70, 0));
            var combo3 = sm.AddState("Combo3_SpinThunder", new Vector3(560, 140, 0));
            var heavyRaise = sm.AddState("HeavyRaise_TwoHandsUp", new Vector3(560, 230, 0));
            var heavySlam = sm.AddState("HeavySlam_Downward", new Vector3(810, 230, 0));
            var kick = sm.AddState("TyphoonKick", new Vector3(560, 320, 0));
            var dodge = sm.AddState("DodgeRoll_Step", new Vector3(260, -20, 0));
            var bow = sm.AddState("SamuraiBow_Respect", new Vector3(260, 320, 0));
            var hitReact = sm.AddState("HitReact", new Vector3(20, 200, 0));
            var die = sm.AddState("Die", new Vector3(20, 300, 0));

            sm.defaultState = locomotion;

            // 3. الانتقالات السلسة (Smooth Crossfade Transitions)
            var toCrouch = locomotion.AddTransition(crouch);
            toCrouch.hasExitTime = false;
            toCrouch.duration = 0.22f;
            toCrouch.AddCondition(AnimatorConditionMode.If, 0, "Crouch");

            var fromCrouch = crouch.AddTransition(locomotion);
            fromCrouch.hasExitTime = false;
            fromCrouch.duration = 0.22f;
            fromCrouch.AddCondition(AnimatorConditionMode.IfNot, 0, "Crouch");

            // كومبو 3 ضربات
            AddAnyTriggerTransition(sm, combo1, "Attack", 0.08f, ("ComboStep", AnimatorConditionMode.Equals, 1));
            AddAnyTriggerTransition(sm, combo2, "Attack", 0.08f, ("ComboStep", AnimatorConditionMode.Equals, 2));
            AddAnyTriggerTransition(sm, combo3, "Attack", 0.08f, ("ComboStep", AnimatorConditionMode.Equals, 3));
            AddReturnToIdle(combo1, locomotion, 0.85f, 0.16f);
            AddReturnToIdle(combo2, locomotion, 0.85f, 0.16f);
            AddReturnToIdle(combo3, locomotion, 0.88f, 0.18f);

            // رفع اليدين والسيف ← الضربة الأرضية الصاعقة
            var toRaise = locomotion.AddTransition(heavyRaise);
            toRaise.hasExitTime = false;
            toRaise.duration = 0.16f;
            toRaise.AddCondition(AnimatorConditionMode.If, 0, "HeavyRaise");

            var toSlam = heavyRaise.AddTransition(heavySlam);
            toSlam.hasExitTime = false;
            toSlam.duration = 0.08f;
            toSlam.AddCondition(AnimatorConditionMode.If, 0, "HeavySlam");

            var cancelRaise = heavyRaise.AddTransition(locomotion);
            cancelRaise.hasExitTime = false;
            cancelRaise.duration = 0.18f;
            cancelRaise.AddCondition(AnimatorConditionMode.IfNot, 0, "HeavyRaise");
            AddReturnToIdle(heavySlam, locomotion, 0.88f, 0.20f);

            // الركلة الإعصارية والتفادي والتحية وإصابة العدو والموت
            AddAnyTriggerTransition(sm, kick, "Kick", 0.08f);
            AddReturnToIdle(kick, locomotion, 0.86f, 0.16f);

            AddAnyTriggerTransition(sm, dodge, "Dodge", 0.06f);
            AddReturnToIdle(dodge, locomotion, 0.84f, 0.14f);

            var toBow = locomotion.AddTransition(bow);
            toBow.hasExitTime = false;
            toBow.duration = 0.22f;
            toBow.AddCondition(AnimatorConditionMode.If, 0, "Bow");
            AddReturnToIdle(bow, locomotion, 0.90f, 0.22f);

            AddAnyTriggerTransition(sm, hitReact, "HitReact", 0.06f);
            AddReturnToIdle(hitReact, locomotion, 0.80f, 0.14f);

            var toDie = sm.AddAnyStateTransition(die);
            toDie.hasExitTime = false;
            toDie.duration = 0.12f;
            toDie.AddCondition(AnimatorConditionMode.If, 0, "Die");

            AssetDatabase.SaveAssets();
            Debug.Log($"[أرض الأبطال] تم إنشاء Animator Controller مع تفعيل IK Pass في: {ControllerPath}");
            return controller;
        }

        private static void AddAnyTriggerTransition(
            AnimatorStateMachine sm,
            AnimatorState target,
            string triggerParam,
            float duration,
            params (string param, AnimatorConditionMode mode, float threshold)[] extraConditions)
        {
            var t = sm.AddAnyStateTransition(target);
            t.hasExitTime = false;
            t.duration = duration;
            t.canTransitionToSelf = false;
            t.AddCondition(AnimatorConditionMode.If, 0, triggerParam);
            foreach (var (param, mode, threshold) in extraConditions)
                t.AddCondition(mode, threshold, param);
        }

        private static void AddReturnToIdle(AnimatorState from, AnimatorState idle, float exitTime, float duration)
        {
            var t = from.AddTransition(idle);
            t.hasExitTime = true;
            t.exitTime = exitTime;
            t.duration = duration;
        }
    }
}
#endif
