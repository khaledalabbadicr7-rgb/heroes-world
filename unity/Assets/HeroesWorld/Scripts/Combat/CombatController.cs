using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using HeroesWorld.Data;
using HeroesWorld.Systems;
using HeroesWorld.Animation;

namespace HeroesWorld.Combat
{
    public interface IDamageable
    {
        void TakeDamage(int amount, Vector3 hitDirection, bool isHeavyOrCrit);
        Transform GetTransform();
        bool IsAlive();
    }

    /// <summary>
    /// نظام قتال وحركة طبيعية بأسلوب Ghost of Tsushima / Genshin Impact / Elden Ring:
    /// - مشي وجري وتسلل (انحناء الركبة) مع تسارع وتباطؤ طبيعي
    /// - كومبو 3 ضربات متتالية + ركلة إعصارية عالية
    /// - رفع اليدين والسيف وشحن ضربة ثقيلة (Heavy Raise & Slam)
    /// - تحية الساموراي بالانحناء (Bow) + تفادي مع لحظة مناعة (Dodge I-Frames)
    /// - تجميد لحظي عند الإصابة (Hitstop) + اهتزاز كاميرا + إطلاق شرارات برق من السيف نحو العدو
    /// </summary>
    [RequireComponent(typeof(CharacterController))]
    public class CombatController : MonoBehaviour
    {
        [Header("References")]
        [SerializeField] private Animator animator;
        [SerializeField] private GhostMovementAndIKController ikController;
        [SerializeField] private Transform cameraTransform;
        [SerializeField] private Transform weaponHitOrigin;
        [SerializeField] private SwordAuraAndLightningVFX swordVfx;
        [SerializeField] private LayerMask enemyLayer;

        [Header("Movement, Crouch & Dodge")]
        [SerializeField] private float rotationSpeed = 12f;
        [SerializeField] private float acceleration = 11f;
        [SerializeField] private float deceleration = 14f;
        [SerializeField] private float sprintMultiplier = 1.42f;
        [SerializeField] private float crouchMultiplier = 0.52f;
        [SerializeField] private float standingHeight = 1.85f;
        [SerializeField] private float crouchHeight = 1.25f;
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
        private Vector3 _currentHorizontalVel;
        private Vector2 _moveInput;

        private int _comboStep;
        private float _comboTimer;
        private float _attackCooldown;
        private float _dodgeCooldown;
        private bool _isDodging;
        private bool _isInvulnerable;
        private bool _isChargingHeavy;
        private float _heavyChargeTimer;
        private bool _isCrouching;
        private bool _isSprinting;
        private bool _hitstopActive;
        private bool _usingKeyboardMove;
        private float _previousYaw;
        private Transform _lockedTarget;

        // Animator parameter hashes
        private static readonly int HashSpeed = Animator.StringToHash("MoveSpeed");
        private static readonly int HashStrafeX = Animator.StringToHash("StrafeX");
        private static readonly int HashStrafeZ = Animator.StringToHash("StrafeZ");
        private static readonly int HashTurnRate = Animator.StringToHash("TurnRate");
        private static readonly int HashCombo = Animator.StringToHash("ComboStep");
        private static readonly int HashHeavyRaise = Animator.StringToHash("HeavyRaise");
        private static readonly int HashHeavySlam = Animator.StringToHash("HeavySlam");
        private static readonly int HashDodge = Animator.StringToHash("Dodge");
        private static readonly int HashKick = Animator.StringToHash("Kick");
        private static readonly int HashCrouch = Animator.StringToHash("Crouch");
        private static readonly int HashSprint = Animator.StringToHash("Sprint");
        private static readonly int HashBow = Animator.StringToHash("Bow");
        private static readonly int HashHitReact = Animator.StringToHash("HitReact");
        private static readonly int HashDie = Animator.StringToHash("Die");
        private float _kickCooldown;

        public int CurrentHp { get; private set; }
        public int MaxHp { get; private set; }
        public bool IsAlive => CurrentHp > 0;
        public bool IsCrouching => _isCrouching;
        public bool IsSprinting => _isSprinting;
        public float DodgeCooldownNormalized => _hero != null && _hero.dashCooldown > 0f ? Mathf.Clamp01(_dodgeCooldown / _hero.dashCooldown) : 0f;
        public float KickCooldownNormalized => Mathf.Clamp01(_kickCooldown / 1.05f);
        public float HeavyChargeNormalized => Mathf.Clamp01(_heavyChargeTimer / heavyChargeMaxTime);

        private void Awake()
        {
            _controller = GetComponent<CharacterController>();
            if (ikController == null) ikController = GetComponent<GhostMovementAndIKController>();
            _previousYaw = transform.eulerAngles.y;
        }

        private void Start()
        {
            RefreshLoadout();
        }

        private void OnDestroy()
        {
            if (_hitstopActive) Time.timeScale = 1f;
        }

        public void RefreshLoadout()
        {
            var save = SaveAndShopManager.Instance?.CurrentSave;
            _hero = GameDatabase.GetHero(save?.selectedHeroId ?? "teoman");
            _weapon = GameDatabase.GetWeapon(save?.equippedWeaponId ?? "steel_sword");

            int levelBonusHp = ((save?.level ?? 1) - 1) * 14 + (save?.armorLevel ?? 0) * 22;
            MaxHp = _hero.baseHp + levelBonusHp;
            CurrentHp = CurrentHp <= 0 ? MaxHp : Mathf.Min(MaxHp, CurrentHp);

            if (swordVfx != null) swordVfx.SetAuraColor(_weapon.auraColor);
        }

        public void SetMoveInput(Vector2 input)
        {
            _usingKeyboardMove = false;
            _moveInput = Vector2.ClampMagnitude(input, 1f);
        }

        public void SetAnimator(Animator targetAnimator)
        {
            animator = targetAnimator;
            ikController?.SetAnimator(targetAnimator);
        }

        public void SetLockedTarget(Transform target)
        {
            _lockedTarget = target;
            ikController?.SetLookTarget(target);
        }

        public void ToggleCrouch()
        {
            _isCrouching = !_isCrouching;
            if (_isCrouching) _isSprinting = false;
            if (animator != null) animator.SetBool(HashCrouch, _isCrouching);
        }

        public void ToggleSprint()
        {
            _isSprinting = !_isSprinting;
            if (_isSprinting) _isCrouching = false;
            if (animator != null)
            {
                animator.SetBool(HashSprint, _isSprinting);
                animator.SetBool(HashCrouch, _isCrouching);
            }
        }

        public void TriggerBow()
        {
            if (!IsAlive || _isDodging || _isChargingHeavy) return;
            _isSprinting = false;
            if (animator != null) animator.SetTrigger(HashBow);
            ikController?.TriggerBowGesture();
        }

        private void Update()
        {
            if (!IsAlive) return;

            _attackCooldown = Mathf.Max(0f, _attackCooldown - Time.deltaTime);
            _dodgeCooldown = Mathf.Max(0f, _dodgeCooldown - Time.deltaTime);
            _kickCooldown = Mathf.Max(0f, _kickCooldown - Time.deltaTime);
            if (_comboTimer > 0f)
            {
                _comboTimer -= Time.deltaTime;
                if (_comboTimer <= 0f) _comboStep = 0;
            }

            // Desktop keyboard fallback for fast PC testing (without sticking on release or overriding touch joystick)
            float h = Input.GetAxisRaw("Horizontal");
            float v = Input.GetAxisRaw("Vertical");
            if (Mathf.Abs(h) > 0.01f || Mathf.Abs(v) > 0.01f)
            {
                _usingKeyboardMove = true;
                _moveInput = new Vector2(h, v).normalized;
            }
            else if (_usingKeyboardMove)
            {
                _usingKeyboardMove = false;
                _moveInput = Vector2.zero;
            }
            if (Input.GetMouseButtonDown(0)) TriggerLightComboAttack();
            if (Input.GetKeyDown(KeyCode.LeftShift)) TriggerDodge();
            if (Input.GetKeyDown(KeyCode.K)) TriggerTyphoonKick();
            if (Input.GetKeyDown(KeyCode.C)) ToggleCrouch();
            if (Input.GetKeyDown(KeyCode.LeftControl)) ToggleSprint();
            if (Input.GetKeyDown(KeyCode.B)) TriggerBow();
            if (Input.GetKey(KeyCode.E)) HoldHeavyRaise(Time.deltaTime);
            if (Input.GetKeyUp(KeyCode.E)) ReleaseHeavySlam();

            UpdateCapsuleHeight();
            if (!_isDodging && !_isChargingHeavy) HandleMovement();
            ApplyGravity();
        }

        private void UpdateCapsuleHeight()
        {
            float targetH = _isCrouching ? crouchHeight : standingHeight;
            _controller.height = Mathf.Lerp(_controller.height, targetH, Time.deltaTime * 10f);
            _controller.center = new Vector3(0f, _controller.height * 0.51f, 0f);
        }

        private Vector3 GetCameraRelativeMoveDirection()
        {
            Vector3 camForward = cameraTransform != null ? cameraTransform.forward : Vector3.forward;
            Vector3 camRight = cameraTransform != null ? cameraTransform.right : Vector3.right;
            camForward.y = 0f; camRight.y = 0f;
            if (camForward.sqrMagnitude < 0.001f) camForward = Vector3.forward;
            if (camRight.sqrMagnitude < 0.001f) camRight = Vector3.right;
            camForward.Normalize(); camRight.Normalize();
            return camForward * _moveInput.y + camRight * _moveInput.x;
        }

        private void HandleMovement()
        {
            Vector3 moveDir = GetCameraRelativeMoveDirection();
            var save = SaveAndShopManager.Instance?.CurrentSave;
            float bootsBonus = (save?.bootsLevel ?? 0) * 0.25f;
            float baseSpeed = (_hero != null ? _hero.moveSpeed : 6.4f) + bootsBonus;
            float stanceMul = _isCrouching ? crouchMultiplier : (_isSprinting && moveDir.sqrMagnitude > 0.1f ? sprintMultiplier : 1f);
            Vector3 targetVel = moveDir * (baseSpeed * stanceMul);

            // تسارع وتباطؤ ناعم لإحساس حركة طبيعي بوزن الجسم (مثل Ghost of Tsushima)
            float rate = targetVel.sqrMagnitude > _currentHorizontalVel.sqrMagnitude ? acceleration : deceleration;
            _currentHorizontalVel = Vector3.MoveTowards(_currentHorizontalVel, targetVel, rate * Time.deltaTime);
            _controller.Move(_currentHorizontalVel * Time.deltaTime);

            if (_lockedTarget != null && !_isSprinting)
            {
                Vector3 toTarget = _lockedTarget.position - transform.position; toTarget.y = 0f;
                if (toTarget.sqrMagnitude > 0.01f)
                    transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(toTarget), Time.deltaTime * rotationSpeed);
            }
            else if (moveDir.sqrMagnitude > 0.02f)
            {
                Quaternion targetRot = Quaternion.LookRotation(moveDir);
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRot, Time.deltaTime * rotationSpeed);
            }

            float normSpeed = baseSpeed > 0.01f ? _currentHorizontalVel.magnitude / baseSpeed : 0f;
            Vector3 localMove = transform.InverseTransformDirection(_currentHorizontalVel / Mathf.Max(baseSpeed, 0.01f));
            float yawRate = Mathf.DeltaAngle(_previousYaw, transform.eulerAngles.y) / Mathf.Max(Time.deltaTime, 0.0001f);
            _previousYaw = transform.eulerAngles.y;

            if (animator != null)
            {
                animator.SetFloat(HashSpeed, normSpeed, 0.1f, Time.deltaTime);
                animator.SetFloat(HashStrafeX, localMove.x, 0.1f, Time.deltaTime);
                animator.SetFloat(HashStrafeZ, localMove.z, 0.1f, Time.deltaTime);
                animator.SetFloat(HashTurnRate, Mathf.Clamp(yawRate / 180f, -1f, 1f), 0.1f, Time.deltaTime);
                animator.SetBool(HashSprint, _isSprinting && normSpeed > 0.4f);
            }

            ikController?.SetLocomotionState(normSpeed, _isCrouching, _attackCooldown > 0.05f || _kickCooldown > 0.55f);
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

            _isCrouching = false;
            if (animator != null) animator.SetBool(HashCrouch, false);
            FaceLockedOrNearestEnemy(6.5f);
            _comboStep = (_comboStep % 3) + 1;
            _comboTimer = comboResetWindow;
            _attackCooldown = _weapon != null ? _weapon.attackCooldown : 0.36f;

            if (animator != null)
            {
                animator.SetInteger(HashCombo, _comboStep);
                animator.SetTrigger("Attack");
            }
            if (swordVfx != null) swordVfx.SetAuraActive(true);
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.swordSlash);

            // تنفيذ الضربة وتفعيل الشرارة الكهربائية من السيف نحو العدو
            bool emitLightning = _comboStep == 3 || (_weapon != null && _weapon.emitsLightning);
            StartCoroutine(ExecuteHitWindow(0.11f, _comboStep == 3 ? 1.45f : 1.0f, emitLightning));
        }

        /// <summary>رفع السيف واليدين وشحن الطاقة لهجمة ثقيلة مدمّرة (مثل Ghost of Tsushima / Elden Ring).</summary>
        public void HoldHeavyRaise(float deltaTime)
        {
            if (!IsAlive || _isDodging) return;
            _isChargingHeavy = true;
            _isCrouching = false;
            _heavyChargeTimer = Mathf.Min(heavyChargeMaxTime, _heavyChargeTimer + deltaTime);
            float chargeRatio = _heavyChargeTimer / heavyChargeMaxTime;
            if (animator != null)
            {
                animator.SetBool(HashCrouch, false);
                animator.SetBool(HashHeavyRaise, true);
            }
            ikController?.SetHandRaiseCharge(chargeRatio, true);
            if (swordVfx != null) swordVfx.PulseHeavyRaiseAura(chargeRatio);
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
            ikController?.SetHandRaiseCharge(0f, false);

            FaceLockedOrNearestEnemy(8f);
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.heavyThunder);
            float dmgMultiplier = Mathf.Lerp(1.6f, 2.75f, chargeRatio);
            StartCoroutine(ExecuteHitWindow(0.14f, dmgMultiplier, true));
        }

        /// <summary>ركلة إعصارية عالية لكسر توازن العدو ودفعه للخلف (بأسلوب Ghost of Tsushima).</summary>
        public void TriggerTyphoonKick()
        {
            if (!IsAlive || _isDodging || _kickCooldown > 0f) return;
            _kickCooldown = 1.05f;
            _isCrouching = false;
            if (animator != null) animator.SetBool(HashCrouch, false);
            FaceLockedOrNearestEnemy(5.5f);
            if (animator != null) animator.SetTrigger(HashKick);
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.typhoonKick);
            StartCoroutine(ExecuteHitWindow(0.10f, 1.35f, false));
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
            ikController?.SetHandRaiseCharge(0f, false);
            if (animator != null)
            {
                animator.SetBool(HashHeavyRaise, false);
                animator.SetTrigger(HashDodge);
            }
            _dodgeCooldown = _hero != null ? _hero.dashCooldown : 2.0f;
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.dodgeWhoosh);

            Vector3 moveDir = GetCameraRelativeMoveDirection();
            Vector3 dir = moveDir.sqrMagnitude > 0.05f ? moveDir.normalized : transform.forward;
            transform.rotation = Quaternion.LookRotation(dir);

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
            float radius = (_weapon != null && _weapon.type == WeaponType.Melee) ? _weapon.range : 12f;

            Collider[] hits = new Collider[12];
            int count = Physics.OverlapSphereNonAlloc(origin, radius, hits, enemyLayer);
            List<Transform> hitTransforms = new();
            bool anyCrit = false;

            var save = SaveAndShopManager.Instance?.CurrentSave;
            int heroAtk = _hero != null ? _hero.baseAtk : 24;
            int weaponAtk = _weapon != null ? _weapon.bonusDamage : 14;
            float critRate = _hero != null ? _hero.critChance : 0.15f;
            Color auraCol = _weapon != null ? _weapon.auraColor : new Color(0.25f, 0.85f, 1f);
            int baseAtk = heroAtk + weaponAtk + ((save?.level ?? 1) - 1) * 4 + (save?.charmLevel ?? 0) * 8;

            for (int i = 0; i < count; i++)
            {
                if (!hits[i].TryGetComponent<IDamageable>(out var target) || !target.IsAlive()) continue;
                bool isCrit = Random.value < critRate || dmgMul > 1.5f;
                int finalDmg = Mathf.RoundToInt(baseAtk * dmgMul * (isCrit ? 1.65f : 1f));
                Vector3 hitDir = target.GetTransform().position - transform.position;
                hitDir.y = 0f;
                if (hitDir.sqrMagnitude < 0.001f) hitDir = transform.forward;
                hitDir.Normalize();
                target.TakeDamage(finalDmg, hitDir, isCrit);
                hitTransforms.Add(target.GetTransform());
                if (isCrit) anyCrit = true;
            }

            if (fireLightning && swordVfx != null && hitTransforms.Count > 0)
            {
                swordVfx.FireLightningArcToTargets(hitTransforms, auraCol);
            }

            if (hitTransforms.Count > 0)
            {
                if (!_hitstopActive)
                    StartCoroutine(HitstopRoutine(anyCrit ? hitstopDuration * 1.4f : hitstopDuration));
                Camera.ThirdPersonLockOnCamera.Instance?.AddShake(anyCrit ? 0.35f : 0.16f);
            }

            yield return new WaitForSeconds(0.18f);
            if (swordVfx != null && !_isChargingHeavy) swordVfx.SetAuraActive(false);
        }

        private IEnumerator HitstopRoutine(float duration)
        {
            _hitstopActive = true;
            float prev = Time.timeScale;
            Time.timeScale = 0.08f;
            yield return new WaitForSecondsRealtime(duration);
            Time.timeScale = prev > 0.1f ? prev : 1f;
            _hitstopActive = false;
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
            if (animator != null)
            {
                animator.SetTrigger(CurrentHp <= 0 ? HashDie : HashHitReact);
            }
            Camera.ThirdPersonLockOnCamera.Instance?.AddShake(0.28f);
        }

        public void HealPercent(float pct)
        {
            CurrentHp = Mathf.Min(MaxHp, CurrentHp + Mathf.RoundToInt(MaxHp * pct));
        }
    }
}
