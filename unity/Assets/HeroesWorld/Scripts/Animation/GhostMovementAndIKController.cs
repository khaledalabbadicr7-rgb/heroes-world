using UnityEngine;

namespace HeroesWorld.Animation
{
    /// <summary>
    /// نظام حركات طبيعية بأسلوب Ghost of Tsushima:
    /// - ثبات القدمين وانحناء الركبتين تلقائياً على الأرض والمنحدرات (Foot & Knee IK)
    /// - ميلان الجسم الطبيعي أثناء الجري والالتفاف (Torso Lean / Banking)
    /// - رفع اليدين والسيف عالياً أثناء الشحن (Two-Hand Raise IK)
    /// - انحناء التسلل (Crouch) وانحناء تحية الساموراي (Bow)
    /// - التفات الرأس نحو العدو أو اتجاه الكاميرا (Look-At IK)
    /// </summary>
    public class GhostMovementAndIKController : MonoBehaviour
    {
        [Header("References")]
        [SerializeField] private Animator animator;
        [SerializeField] private Transform modelRoot;
        [SerializeField] private Transform lookTarget;

        [Header("Foot & Knee Ground IK")]
        [SerializeField] private bool enableFootIK = true;
        [SerializeField] private LayerMask groundLayer = ~0;
        [SerializeField] private float footRayDistance = 1.4f;
        [SerializeField] private float footOffsetY = 0.08f;
        [SerializeField] private float pelvisSmoothSpeed = 12f;
        [SerializeField] private float maxPelvisDrop = 0.42f;

        [Header("Upper Body & Hand Raise IK")]
        [SerializeField] private Transform raiseLeftHandTarget;
        [SerializeField] private Transform raiseRightHandTarget;
        [SerializeField] private float lookAtWeight = 0.55f;

        [Header("Natural Lean & Crouch")]
        [SerializeField] private float maxTurnLeanAngle = 11f;
        [SerializeField] private float maxForwardRunLean = 7f;
        [SerializeField] private float leanSmoothSpeed = 8f;
        [SerializeField] private float crouchVisualDrop = 0.34f;

        private float _currentPelvisOffset;
        private float _currentTurnLean;
        private float _currentRunLean;
        private float _previousYaw;
        private float _handRaiseWeight;
        private float _targetHandRaiseWeight;
        private float _bowBlend;
        private bool _isBowing;
        private float _bowTimer;
        private bool _isCrouching;
        private bool _combatOverrideActive;
        private float _normalizedSpeed;
        private Vector3 _initialModelLocalPos;
        private Quaternion _initialModelLocalRot;

        private void Awake()
        {
            if (animator == null) animator = GetComponentInChildren<Animator>();
            if (modelRoot == null) modelRoot = transform.Find("ModelContainer");
            if (modelRoot != null)
            {
                _initialModelLocalPos = modelRoot.localPosition;
                _initialModelLocalRot = modelRoot.localRotation;
            }
            _previousYaw = transform.eulerAngles.y;
            AttachIKRelay(animator);
        }

        public void SetAnimator(Animator targetAnimator)
        {
            animator = targetAnimator;
            AttachIKRelay(targetAnimator);
        }

        private void AttachIKRelay(Animator targetAnimator)
        {
            if (targetAnimator == null) return;
            if (!targetAnimator.TryGetComponent<AnimatorIKRelay>(out var relay))
                relay = targetAnimator.gameObject.AddComponent<AnimatorIKRelay>();
            relay.Initialize(this);
        }

        public void SetLookTarget(Transform target)
        {
            lookTarget = target;
        }

        public void SetLocomotionState(float normalizedSpeed, bool isCrouching, bool combatOverride)
        {
            _normalizedSpeed = Mathf.Clamp(normalizedSpeed, 0f, 1.8f);
            _isCrouching = isCrouching;
            _combatOverrideActive = combatOverride;
        }

        public void SetHandRaiseCharge(float chargeNormalized, bool active)
        {
            _targetHandRaiseWeight = active ? Mathf.Clamp01(0.45f + chargeNormalized * 0.55f) : 0f;
        }

        public void TriggerBowGesture(float duration = 1.6f)
        {
            _isBowing = true;
            _bowTimer = duration;
        }

        private void Update()
        {
            float dt = Mathf.Max(Time.deltaTime, 0.0001f);

            // حساب زاوية الالتفاف لإمالة الجسم طبيعياً أثناء الجري
            float currentYaw = transform.eulerAngles.y;
            float yawDelta = Mathf.DeltaAngle(_previousYaw, currentYaw) / dt;
            _previousYaw = currentYaw;

            float targetTurnLean = Mathf.Clamp(-yawDelta * 0.045f, -maxTurnLeanAngle, maxTurnLeanAngle) * Mathf.Clamp01(_normalizedSpeed);
            float targetRunLean = (_combatOverrideActive ? 0f : Mathf.Clamp01(_normalizedSpeed - 0.15f) * maxForwardRunLean) + (_isCrouching ? 11f : 0f);

            if (_isBowing)
            {
                _bowTimer -= dt;
                _bowBlend = Mathf.MoveTowards(_bowBlend, 1f, dt * 4.5f);
                if (_bowTimer <= 0f) _isBowing = false;
            }
            else
            {
                _bowBlend = Mathf.MoveTowards(_bowBlend, 0f, dt * 4.0f);
            }

            _currentTurnLean = Mathf.Lerp(_currentTurnLean, targetTurnLean, dt * leanSmoothSpeed);
            _currentRunLean = Mathf.Lerp(_currentRunLean, targetRunLean, dt * leanSmoothSpeed);
            _handRaiseWeight = Mathf.Lerp(_handRaiseWeight, _targetHandRaiseWeight, dt * 10f);

            ApplyProceduralPostureFallback(dt);
        }

        /// <summary>
        /// يطبّق ميلان الجسم والانحناء وخفض الركبتين على ModelContainer عندما لا يكون هناك Avatar بشري جاهز بعد،
        /// ويبقي الإمالة الخفيفة طبيعية عند وجود مجسم VRoid/Mixamo أيضاً.
        /// </summary>
        private void ApplyProceduralPostureFallback(float dt)
        {
            if (modelRoot == null) return;

            bool hasHumanoidAnimator = animator != null && animator.runtimeAnimatorController != null && animator.isHuman;
            float drop = _isCrouching && !hasHumanoidAnimator ? crouchVisualDrop : 0f;
            float breathe = Mathf.Sin(Time.time * 2.1f) * 0.012f;

            Vector3 targetPos = _initialModelLocalPos + Vector3.up * (breathe - drop);
            modelRoot.localPosition = Vector3.Lerp(modelRoot.localPosition, targetPos, dt * 10f);

            float bowPitch = hasHumanoidAnimator ? 0f : _bowBlend * 34f;
            float pitch = _currentRunLean * (hasHumanoidAnimator ? 0.35f : 1f) + bowPitch;
            float roll = _currentTurnLean * (hasHumanoidAnimator ? 0.45f : 1f);

            Quaternion targetRot = _initialModelLocalRot * Quaternion.Euler(pitch, 0f, roll);
            modelRoot.localRotation = Quaternion.Slerp(modelRoot.localRotation, targetRot, dt * leanSmoothSpeed);
        }

        public void EvaluateAnimatorIK(int layerIndex)
        {
            if (animator == null || !animator.isHuman) return;

            // 1. التفات الرأس نحو العدو المثبّت أو نقطة النظر
            if (lookTarget != null && !_isBowing)
            {
                animator.SetLookAtWeight(lookAtWeight, 0.25f, 0.7f, 0.85f, 0.5f);
                animator.SetLookAtPosition(lookTarget.position + Vector3.up * 1.35f);
            }
            else
            {
                animator.SetLookAtWeight(0f);
            }

            // 2. انحناء تحية الساموراي (Spine & Chest Bow)
            if (_bowBlend > 0.01f)
            {
                animator.SetBoneLocalRotation(HumanBodyBones.Spine, Quaternion.Euler(_bowBlend * 24f, 0f, 0f));
                animator.SetBoneLocalRotation(HumanBodyBones.Chest, Quaternion.Euler(_bowBlend * 18f, 0f, 0f));
                animator.SetBoneLocalRotation(HumanBodyBones.Head, Quaternion.Euler(_bowBlend * 12f, 0f, 0f));
            }

            // 3. رفع اليدين والسيف عالياً أثناء الشحن الثقيل
            if (_handRaiseWeight > 0.01f)
            {
                Vector3 fallbackRight = transform.position + transform.up * 2.15f + transform.right * 0.22f + transform.forward * 0.18f;
                Vector3 fallbackLeft = transform.position + transform.up * 2.02f + transform.right * 0.04f + transform.forward * 0.15f;

                Vector3 rPos = raiseRightHandTarget != null ? raiseRightHandTarget.position : fallbackRight;
                Vector3 lPos = raiseLeftHandTarget != null ? raiseLeftHandTarget.position : fallbackLeft;

                animator.SetIKPositionWeight(AvatarIKGoal.RightHand, _handRaiseWeight);
                animator.SetIKPosition(AvatarIKGoal.RightHand, rPos);
                animator.SetIKPositionWeight(AvatarIKGoal.LeftHand, _handRaiseWeight * 0.9f);
                animator.SetIKPosition(AvatarIKGoal.LeftHand, lPos);
            }
            else
            {
                animator.SetIKPositionWeight(AvatarIKGoal.RightHand, 0f);
                animator.SetIKPositionWeight(AvatarIKGoal.LeftHand, 0f);
            }

            // 4. ثبات القدمين وانحناء الركبتين على الأرض والمنحدرات
            if (!enableFootIK || _combatOverrideActive)
            {
                animator.SetIKPositionWeight(AvatarIKGoal.LeftFoot, 0f);
                animator.SetIKRotationWeight(AvatarIKGoal.LeftFoot, 0f);
                animator.SetIKPositionWeight(AvatarIKGoal.RightFoot, 0f);
                animator.SetIKRotationWeight(AvatarIKGoal.RightFoot, 0f);
                return;
            }

            float leftWeight = SolveFootIK(AvatarIKGoal.LeftFoot, out float leftDrop);
            float rightWeight = SolveFootIK(AvatarIKGoal.RightFoot, out float rightDrop);

            float targetPelvisOffset = Mathf.Clamp(Mathf.Min(leftDrop, rightDrop), -maxPelvisDrop, 0.05f);
            if (leftWeight < 0.05f && rightWeight < 0.05f) targetPelvisOffset = 0f;
            _currentPelvisOffset = Mathf.Lerp(_currentPelvisOffset, targetPelvisOffset, Time.deltaTime * pelvisSmoothSpeed);

            Vector3 bodyPos = animator.bodyPosition;
            bodyPos.y += _currentPelvisOffset;
            animator.bodyPosition = bodyPos;
        }

        private float SolveFootIK(AvatarIKGoal foot, out float verticalDrop)
        {
            verticalDrop = 0f;
            float weight = _normalizedSpeed < 0.15f ? 0.95f : 0.45f;
            Vector3 footPos = animator.GetIKPosition(foot);
            Vector3 rayOrigin = footPos + Vector3.up * 0.65f;

            if (Physics.Raycast(rayOrigin, Vector3.down, out RaycastHit hit, footRayDistance, groundLayer, QueryTriggerInteraction.Ignore))
            {
                // تجنّب اصطدام الشعاع بجسم اللاعب نفسه
                if (hit.transform == transform || hit.transform.IsChildOf(transform))
                {
                    animator.SetIKPositionWeight(foot, 0f);
                    animator.SetIKRotationWeight(foot, 0f);
                    return 0f;
                }

                Vector3 targetPos = hit.point + Vector3.up * footOffsetY;
                verticalDrop = targetPos.y - transform.position.y;

                animator.SetIKPositionWeight(foot, weight);
                animator.SetIKRotationWeight(foot, weight);
                animator.SetIKPosition(foot, targetPos);

                Quaternion footRot = Quaternion.FromToRotation(Vector3.up, hit.normal) * animator.GetIKRotation(foot);
                animator.SetIKRotation(foot, footRot);
                return weight;
            }

            animator.SetIKPositionWeight(foot, 0f);
            animator.SetIKRotationWeight(foot, 0f);
            return 0f;
        }
    }
}
