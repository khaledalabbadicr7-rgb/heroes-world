using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using HeroesWorld.Data;
using HeroesWorld.Systems;

namespace HeroesWorld.Combat
{
    public interface IDamageable
    {
        void TakeDamage(int amount, Vector3 hitDirection, bool isHeavyOrCrit);
        Transform GetTransform();
        bool IsAlive();
    }

    /// <summary>
    /// نظام قتال أكشن RPG متطور بأسلوب Genshin Impact / Elden Ring / God of War:
    /// - كومبو 3 ضربات متتالية
    /// - رفع السيف وشحن ضربة ثقيلة (Heavy Raise & Slam)
    /// - تفادي مع لحظة مناعة (Dodge I-Frames)
    /// - تجميد لحظي عند الإصابة (Hitstop) + اهتزاز كاميرا + إطلاق شرارات برق من السيف نحو العدو
    /// </summary>
    [RequireComponent(typeof(CharacterController))]
    public class CombatController : MonoBehaviour
    {
        [Header("References")]
        [SerializeField] private Animator animator;
        [SerializeField] private Transform cameraTransform;
        [SerializeField] private Transform weaponHitOrigin;
        [SerializeField] private SwordAuraAndLightningVFX swordVfx;
        [SerializeField] private LayerMask enemyLayer;

        [Header("Movement & Dodge")]
        [SerializeField] private float rotationSpeed = 14f;
        [SerializeField] private float gravity = -24f;
        [SerializeField] private float dodgeDistance = 5.5f;
        [SerializeField] private float dodgeDuration = 0.28f;

        [Header("Combat Feel")]
        [SerializeField] private float comboResetWindow = 1.05f;
        [SerializeField] private float heavyChargeMaxTime = 0.85f;
        [SerializeField] private float hitstopDuration = 0.045f;

        private CharacterController _controller;
        private HeroDefinition _hero;
        private WeaponDefinition _weapon;
        private Vector3 _velocity;
        private Vector2 _moveInput;

        private int _comboStep;
        private float _comboTimer;
        private float _attackCooldown;
        private float _dodgeCooldown;
        private bool _isDodging;
        private bool _isInvulnerable;
        private bool _isChargingHeavy;
        private float _heavyChargeTimer;
        private Transform _lockedTarget;

        // Animator parameter hashes
        private static readonly int HashSpeed = Animator.StringToHash("MoveSpeed");
        private static readonly int HashCombo = Animator.StringToHash("ComboStep");
        private static readonly int HashHeavyRaise = Animator.StringToHash("HeavyRaise");
        private static readonly int HashHeavySlam = Animator.StringToHash("HeavySlam");
        private static readonly int HashDodge = Animator.StringToHash("Dodge");

        public int CurrentHp { get; private set; }
        public int MaxHp { get; private set; }
        public bool IsAlive => CurrentHp > 0;

        private void Awake()
        {
            _controller = GetComponent<CharacterController>();
        }

        private void Start()
        {
            RefreshLoadout();
        }

        public void RefreshLoadout()
        {
            var save = SaveAndShopManager.Instance?.CurrentSave;
            _hero = GameDatabase.GetHero(save?.selectedHeroId ?? "teoman");
            _weapon = GameDatabase.GetWeapon(save?.equippedWeaponId ?? "steel_sword");

            int levelBonusHp = ((save?.level ?? 1) - 1) * 14 + (save?.armorLevel ?? 0) * 22;
            MaxHp = _hero.baseHp + levelBonusHp;
            CurrentHp = MaxHp;

            if (swordVfx != null) swordVfx.SetAuraColor(_weapon.auraColor);
        }

        public void SetMoveInput(Vector2 input) => _moveInput = Vector2.ClampMagnitude(input, 1f);
        public void SetLockedTarget(Transform target) => _lockedTarget = target;

        private void Update()
        {
            if (!IsAlive) return;

            _attackCooldown = Mathf.Max(0f, _attackCooldown - Time.deltaTime);
            _dodgeCooldown = Mathf.Max(0f, _dodgeCooldown - Time.deltaTime);
            if (_comboTimer > 0f)
            {
                _comboTimer -= Time.deltaTime;
                if (_comboTimer <= 0f) _comboStep = 0;
            }

            // Desktop keyboard fallback for fast PC testing
            if (Mathf.Abs(Input.GetAxisRaw("Horizontal")) > 0.01f || Mathf.Abs(Input.GetAxisRaw("Vertical")) > 0.01f)
            {
                _moveInput = new Vector2(Input.GetAxisRaw("Horizontal"), Input.GetAxisRaw("Vertical")).normalized;
            }
            if (Input.GetMouseButtonDown(0)) TriggerLightComboAttack();
            if (Input.GetKeyDown(KeyCode.LeftShift)) TriggerDodge();
            if (Input.GetKey(KeyCode.E)) HoldHeavyRaise(Time.deltaTime);
            if (Input.GetKeyUp(KeyCode.E)) ReleaseHeavySlam();

            if (!_isDodging && !_isChargingHeavy) HandleMovement();
            ApplyGravity();
        }

        private void HandleMovement()
        {
            Vector3 camForward = cameraTransform != null ? cameraTransform.forward : Vector3.forward;
            Vector3 camRight = cameraTransform != null ? cameraTransform.right : Vector3.right;
            camForward.y = 0f; camRight.y = 0f;
            camForward.Normalize(); camRight.Normalize();

            Vector3 moveDir = camForward * _moveInput.y + camRight * _moveInput.x;
            float speed = _hero != null ? _hero.moveSpeed : 6.4f;
            _controller.Move(moveDir * (speed * Time.deltaTime));

            if (moveDir.sqrMagnitude > 0.02f)
            {
                Quaternion targetRot = Quaternion.LookRotation(moveDir);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRot, Time.deltaTime * rotationSpeed);
            }
            else if (_lockedTarget != null)
            {
                Vector3 toTarget = _lockedTarget.position - transform.position; toTarget.y = 0f;
                if (toTarget.sqrMagnitude > 0.01f)
                    transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(toTarget), Time.deltaTime * rotationSpeed);
            }

            if (animator != null) animator.SetFloat(HashSpeed, moveDir.magnitude, 0.1f, Time.deltaTime);
        }

        private void ApplyGravity()
        {
            if (_controller.isGrounded && _velocity.y < 0f) _velocity.y = -2f;
            _velocity.y += gravity * Time.deltaTime;
            _controller.Move(_velocity * Time.deltaTime);
        }

        /// <summary>ضربة سريعة ضمن كومبو من 3 حركات متتالية مع هالة السيف وشرارات البرق.</summary>
        public void TriggerLightComboAttack()
        {
            if (!IsAlive || _isDodging || _attackCooldown > 0f) return;

            FaceLockedOrNearestEnemy(6.5f);
            _comboStep = (_comboStep % 3) + 1;
            _comboTimer = comboResetWindow;
            _attackCooldown = _weapon.attackCooldown;

            if (animator != null)
            {
                animator.SetInteger(HashCombo, _comboStep);
                animator.SetTrigger("Attack");
            }
            if (swordVfx != null) swordVfx.SetAuraActive(true);

            // تنفيذ الضربة وتفعيل الشرارة الكهربائية من السيف نحو العدو
            StartCoroutine(ExecuteHitWindow(0.11f, _comboStep == 3 ? 1.45f : 1.0f, _comboStep == 3 || _weapon.emitsLightning));
        }

        /// <summary>رفع السيف وشحن الطاقة لهجمة ثقيلة مدمّرة (مثل Elden Ring / God of War).</summary>
        public void HoldHeavyRaise(float deltaTime)
        {
            if (!IsAlive || _isDodging) return;
            _isChargingHeavy = true;
            _heavyChargeTimer = Mathf.Min(heavyChargeMaxTime, _heavyChargeTimer + deltaTime);
            if (animator != null) animator.SetBool(HashHeavyRaise, true);
            if (swordVfx != null) swordVfx.PulseHeavyRaiseAura(_heavyChargeTimer / heavyChargeMaxTime);
        }

        public void ReleaseHeavySlam()
        {
            if (!_isChargingHeavy) return;
            _isChargingHeavy = false;
            float chargeRatio = Mathf.Clamp01(_heavyChargeTimer / heavyChargeMaxTime);
            _heavyChargeTimer = 0f;

            if (animator != null)
            {
                animator.SetBool(HashHeavyRaise, false);
                animator.SetTrigger(HashHeavySlam);
            }

            FaceLockedOrNearestEnemy(8f);
            float dmgMultiplier = Mathf.Lerp(1.6f, 2.75f, chargeRatio);
            StartCoroutine(ExecuteHitWindow(0.14f, dmgMultiplier, true));
        }

        public void TriggerDodge()
        {
            if (!IsAlive || _isDodging || _dodgeCooldown > 0f) return;
            StartCoroutine(DodgeCoroutine());
        }

        private IEnumerator DodgeCoroutine()
        {
            _isDodging = true;
            _isInvulnerable = true;
            _isChargingHeavy = false;
            _dodgeCooldown = _hero != null ? _hero.dashCooldown : 2.0f;
            if (animator != null) animator.SetTrigger(HashDodge);

            Vector3 dir = _moveInput.sqrMagnitude > 0.05f ? transform.forward : transform.forward;
            float elapsed = 0f;
            float speed = dodgeDistance / dodgeDuration;
            while (elapsed < dodgeDuration)
            {
                _controller.Move(dir * (speed * Time.deltaTime));
                elapsed += Time.deltaTime;
                yield return null;
            }
            _isInvulnerable = false;
            _isDodging = false;
        }

        private IEnumerator ExecuteHitWindow(float delay, float dmgMul, bool fireLightning)
        {
            yield return new WaitForSeconds(delay);
            Vector3 origin = weaponHitOrigin != null ? weaponHitOrigin.position : transform.position + transform.forward * 1.4f;
            float radius = _weapon.type == WeaponType.Melee ? _weapon.range : 12f;

            Collider[] hits = new Collider[12];
            int count = Physics.OverlapSphereNonAlloc(origin, radius, hits, enemyLayer);
            List<Transform> hitTransforms = new();
            bool anyCrit = false;

            var save = SaveAndShopManager.Instance?.CurrentSave;
            int baseAtk = _hero.baseAtk + _weapon.bonusDamage + ((save?.level ?? 1) - 1) * 4 + (save?.charmLevel ?? 0) * 8;

            for (int i = 0; i < count; i++)
            {
                if (!hits[i].TryGetComponent<IDamageable>(out var target) || !target.IsAlive()) continue;
                bool isCrit = Random.value < _hero.critChance || dmgMul > 1.5f;
                int finalDmg = Mathf.RoundToInt(baseAtk * dmgMul * (isCrit ? 1.65f : 1f));
                Vector3 hitDir = (target.GetTransform().position - transform.position).normalized;
                target.TakeDamage(finalDmg, hitDir, isCrit);
                hitTransforms.Add(target.GetTransform());
                if (isCrit) anyCrit = true;
            }

            if (fireLightning && swordVfx != null && hitTransforms.Count > 0)
            {
                swordVfx.FireLightningArcToTargets(hitTransforms, _weapon.auraColor);
            }

            if (hitTransforms.Count > 0)
            {
                StartCoroutine(HitstopRoutine(anyCrit ? hitstopDuration * 1.4f : hitstopDuration));
                Camera.ThirdPersonLockOnCamera.Instance?.AddShake(anyCrit ? 0.35f : 0.16f);
            }

            yield return new WaitForSeconds(0.18f);
            if (swordVfx != null && !_isChargingHeavy) swordVfx.SetAuraActive(false);
        }

        private IEnumerator HitstopRoutine(float duration)
        {
            float prev = Time.timeScale;
            Time.timeScale = 0.08f;
            yield return new WaitForSecondsRealtime(duration);
            Time.timeScale = prev;
        }

        private void FaceLockedOrNearestEnemy(float searchRange)
        {
            Transform tgt = _lockedTarget;
            if (tgt == null)
            {
                Collider[] cols = Physics.OverlapSphere(transform.position, searchRange, enemyLayer);
                float best = float.MaxValue;
                foreach (var c in cols)
                {
                    float d = (c.transform.position - transform.position).sqrMagnitude;
                    if (d < best) { best = d; tgt = c.transform; }
                }
            }
            if (tgt != null)
            {
                Vector3 dir = tgt.position - transform.position; dir.y = 0f;
                if (dir.sqrMagnitude > 0.01f) transform.rotation = Quaternion.LookRotation(dir);
            }
        }

        public void ReceiveEnemyDamage(int rawDamage)
        {
            if (_isInvulnerable || !IsAlive) return;
            var save = SaveAndShopManager.Instance?.CurrentSave;
            float reduction = Mathf.Min(0.45f, (save?.armorLevel ?? 0) * 0.06f);
            int real = Mathf.Max(2, Mathf.RoundToInt(rawDamage * (1f - reduction)));
            CurrentHp = Mathf.Max(0, CurrentHp - real);
            Camera.ThirdPersonLockOnCamera.Instance?.AddShake(0.28f);
        }

        public void HealPercent(float pct)
        {
            CurrentHp = Mathf.Min(MaxHp, CurrentHp + Mathf.RoundToInt(MaxHp * pct));
        }
    }
}
