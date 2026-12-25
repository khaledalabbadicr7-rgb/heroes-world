using System.Collections;
using UnityEngine;
using UnityEngine.AI;
using HeroesWorld.Combat;

namespace HeroesWorld.AI
{
    public enum BossState { Idle, Chase, TelegraphCharge, Charge, TelegraphSlam, Slam, PhaseTwoRage, Dead }

    /// <summary>
    /// ذكاء اصطناعي لزعماء المراحل بأسلوب Elden Ring / God of War:
    /// مراحلتان قتاليتان (Phase 2 عند 50% صحة) + دوائر تحذير أرضية + اندفاع + ضربة أرضية مدمرة.
    /// </summary>
    [RequireComponent(typeof(NavMeshAgent))]
    public class BossEnemyAI : MonoBehaviour, IDamageable
    {
        [Header("Boss Stats")]
        public string bossNameAr = "ملك التنانين القرمزي";
        public int maxHp = 2500;
        public int baseDamage = 36;
        public float slamRadius = 6.5f;
        public int rewardCoins = 500;

        [Header("References")]
        [SerializeField] private Animator animator;
        [SerializeField] private GameObject slamWarningDecal;
        [SerializeField] private ParticleSystem rageAuraVfx;

        private NavMeshAgent _agent;
        private Transform _player;
        private CombatController _playerCombat;
        private int _currentHp;
        private BossState _state = BossState.Idle;
        private float _patternCooldown = 2.6f;
        private bool _phaseTwoTriggered;

        public int CurrentHp => _currentHp;
        public bool IsAlive() => _state != BossState.Dead && _currentHp > 0;
        public Transform GetTransform() => transform;

        private void Awake()
        {
            _agent = GetComponent<NavMeshAgent>();
            _currentHp = maxHp;
            if (slamWarningDecal != null) slamWarningDecal.SetActive(false);
        }

        private void Start()
        {
            var pc = FindFirstObjectByType<CombatController>();
            if (pc != null) { _player = pc.transform; _playerCombat = pc; }
        }

        private void Update()
        {
            if (!IsAlive() || _player == null) return;

            float dist = Vector3.Distance(transform.position, _player.position);
            if (_state == BossState.Idle && dist < 24f) _state = BossState.Chase;

            if (_state == BossState.Chase)
            {
                _agent.isStopped = false;
                _agent.SetDestination(_player.position);
                if (animator != null) animator.SetFloat("Speed", _agent.velocity.magnitude);

                _patternCooldown -= Time.deltaTime;
                if (_patternCooldown <= 0f)
                {
                    if (dist < slamRadius * 1.15f) StartCoroutine(SlamAttackRoutine());
                    else StartCoroutine(ChargeAttackRoutine());
                }
            }
        }

        private IEnumerator SlamAttackRoutine()
        {
            _state = BossState.TelegraphSlam;
            _agent.isStopped = true;
            if (slamWarningDecal != null) slamWarningDecal.SetActive(true);
            if (animator != null) animator.SetTrigger("TelegraphSlam");
            yield return new WaitForSeconds(0.95f);

            _state = BossState.Slam;
            if (slamWarningDecal != null) slamWarningDecal.SetActive(false);
            if (animator != null) animator.SetTrigger("Slam");
            Camera.ThirdPersonLockOnCamera.Instance?.AddShake(0.55f);

            if (Vector3.Distance(transform.position, _player.position) <= slamRadius)
                _playerCombat?.ReceiveEnemyDamage(Mathf.RoundToInt(baseDamage * (_phaseTwoTriggered ? 1.35f : 1.1f)));

            yield return new WaitForSeconds(0.8f);
            _patternCooldown = _phaseTwoTriggered ? 2.0f : 3.0f;
            if (IsAlive()) _state = BossState.Chase;
        }

        private IEnumerator ChargeAttackRoutine()
        {
            _state = BossState.TelegraphCharge;
            _agent.isStopped = true;
            Vector3 dir = (_player.position - transform.position); dir.y = 0f; dir.Normalize();
            transform.rotation = Quaternion.LookRotation(dir);
            if (animator != null) animator.SetTrigger("Roar");
            yield return new WaitForSeconds(0.75f);

            _state = BossState.Charge;
            float elapsed = 0f;
            float chargeSpeed = _phaseTwoTriggered ? 18f : 14f;
            while (elapsed < 0.55f && IsAlive())
            {
                transform.position += dir * (chargeSpeed * Time.deltaTime);
                if (Vector3.Distance(transform.position, _player.position) < 2.2f)
                    _playerCombat?.ReceiveEnemyDamage(baseDamage);
                elapsed += Time.deltaTime;
                yield return null;
            }
            yield return new WaitForSeconds(0.5f);
            _patternCooldown = _phaseTwoTriggered ? 2.1f : 3.2f;
            if (IsAlive()) _state = BossState.Chase;
        }

        public void TakeDamage(int amount, Vector3 hitDirection, bool isHeavyOrCrit)
        {
            if (!IsAlive()) return;
            _currentHp = Mathf.Max(0, _currentHp - amount);
            if (!_phaseTwoTriggered && _currentHp <= maxHp * 0.5f)
            {
                _phaseTwoTriggered = true;
                if (rageAuraVfx != null) rageAuraVfx.Play();
                _agent.speed *= 1.25f;
            }
            if (_currentHp <= 0)
            {
                _state = BossState.Dead;
                _agent.isStopped = true;
                if (animator != null) animator.SetTrigger("Die");
                Systems.SaveAndShopManager.Instance?.AddCoins(rewardCoins);
            }
        }
    }
}
