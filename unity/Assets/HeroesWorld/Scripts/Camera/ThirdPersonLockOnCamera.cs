using UnityEngine;
using HeroesWorld.Combat;

namespace HeroesWorld.Camera
{
    /// <summary>
    /// كاميرا منظور ثالث بأسلوب Genshin Impact و Elden Ring:
    /// دوران حر 360° + تثبيت الهدف على العدو/الزعيم (Lock-On) + منع اختراق الجدران + اهتزاز الضربات.
    /// </summary>
    public class ThirdPersonLockOnCamera : MonoBehaviour
    {
        public static ThirdPersonLockOnCamera Instance { get; private set; }

        [Header("Follow Settings")]
        [SerializeField] private Transform followTarget;
        [SerializeField] private Vector3 targetOffset = new(0f, 1.65f, 0f);
        [SerializeField] private float distance = 5.6f;
        [SerializeField] private float minPitch = -18f;
        [SerializeField] private float maxPitch = 62f;
        [SerializeField] private float orbitSensitivity = 0.22f;
        [SerializeField] private float followSmooth = 14f;
        [SerializeField] private LayerMask collisionMask;

        [Header("Lock-On")]
        [SerializeField] private float lockOnRadius = 22f;
        [SerializeField] private LayerMask enemyLayer;
        [SerializeField] private CombatController playerCombat;

        private float _yaw;
        private float _pitch = 16f;
        private float _shakeIntensity;
        private Transform _lockedTarget;

        private void Awake() => Instance = this;

        public void AddOrbitDelta(Vector2 delta)
        {
            if (_lockedTarget != null) return;
            _yaw += delta.x * orbitSensitivity;
            _pitch = Mathf.Clamp(_pitch - delta.y * orbitSensitivity, minPitch, maxPitch);
        }

        public void AddShake(float amount) => _shakeIntensity = Mathf.Min(0.8f, _shakeIntensity + amount);

        public void ToggleLockOn()
        {
            if (_lockedTarget != null)
            {
                _lockedTarget = null;
                playerCombat?.SetLockedTarget(null);
                return;
            }
            if (followTarget == null) return;
            Collider[] cols = Physics.OverlapSphere(followTarget.position, lockOnRadius, enemyLayer);
            float best = float.MaxValue;
            Transform candidate = null;
            foreach (var c in cols)
            {
                float d = (c.transform.position - followTarget.position).sqrMagnitude;
                if (d < best) { best = d; candidate = c.transform; }
            }
            _lockedTarget = candidate;
            playerCombat?.SetLockedTarget(_lockedTarget);
        }

        private void LateUpdate()
        {
            if (followTarget == null) return;

            if (_lockedTarget != null && (!_lockedTarget.gameObject.activeInHierarchy ||
                Vector3.Distance(followTarget.position, _lockedTarget.position) > lockOnRadius * 1.25f))
            {
                _lockedTarget = null;
                playerCombat?.SetLockedTarget(null);
            }

            Vector3 pivot = followTarget.position + targetOffset;
            if (_lockedTarget != null)
            {
                Vector3 lookDir = (_lockedTarget.position + Vector3.up * 1.2f) - pivot;
                float targetYaw = Mathf.Atan2(lookDir.x, lookDir.z) * Mathf.Rad2Deg;
                _yaw = Mathf.LerpAngle(_yaw, targetYaw, Time.deltaTime * 8f);
                _pitch = Mathf.Lerp(_pitch, 18f, Time.deltaTime * 6f);
            }

            Quaternion rot = Quaternion.Euler(_pitch, _yaw, 0f);
            Vector3 desiredPos = pivot - (rot * Vector3.forward * distance);

            // منع الكاميرا من اختراق الجدران أو الأرض
            if (Physics.SphereCast(pivot, 0.25f, (desiredPos - pivot).normalized, out RaycastHit hit, distance, collisionMask))
            {
                desiredPos = pivot + (desiredPos - pivot).normalized * Mathf.Max(1.4f, hit.distance - 0.15f);
            }

            if (_shakeIntensity > 0.001f)
            {
                desiredPos += Random.insideUnitSphere * _shakeIntensity;
                _shakeIntensity = Mathf.MoveTowards(_shakeIntensity, 0f, Time.deltaTime * 2.2f);
            }

            transform.position = Vector3.Lerp(transform.position, desiredPos, Time.deltaTime * followSmooth);
            transform.LookAt(_lockedTarget != null ? Vector3.Lerp(pivot, _lockedTarget.position + Vector3.up * 1.2f, 0.35f) : pivot);
        }
    }
}
