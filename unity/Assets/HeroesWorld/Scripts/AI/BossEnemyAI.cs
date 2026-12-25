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
        public int rewardXp = 220;
        public bool grantCoinsOnDeath = true;

        [Header("References")]
        [SerializeField] private Animator animator;
        [SerializeField] private GameObject slamWarningDecal;
        [SerializeField] private ParticleSystem rageAuraVfx;

        public event System.Action<BossEnemyAI> OnBossDefeated;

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
                float moveSpeed = 0f;
                if (_agent != null && _agent.isOnNavMesh)
                {
                    _agent.isStopped = false;
                    _agent.SetDestination(_player.position);
                    moveSpeed = _agent.velocity.magnitude;
                }
                else
                {
                    Vector3 toPlayer = _player.position - transform.position;
                    toPlayer.y = 0f;
                    if (toPlayer.sqrMagnitude > 0.01f)
                    {
                        Vector3 dir = toPlayer.normalized;
                        float fallbackSpeed = _phaseTwoTriggered ? 4.8f : 3.7f;
                        transform.position += dir * (fallbackSpeed * Time.deltaTime);
                        transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(dir), Time.deltaTime * 6f);
                        moveSpeed = fallbackSpeed;
                    }
                }
                if (animator != null) animator.SetFloat("Speed", moveSpeed);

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
            if (_agent != null && _agent.isOnNavMesh) _agent.isStopped = true;
            if (slamWarningDecal != null) slamWarningDecal.SetActive(true);
            if (animator != null) animator.SetTrigger("TelegraphSlam");
            yield return new WaitForSeconds(0.95f);

            _state = BossState.Slam;
            if (slamWarningDecal != null) slamWarningDecal.SetActive(false);
            if (animator != null) animator.SetTrigger("Slam");
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.heavyThunder);
            Camera.ThirdPersonLockOnCamera.Instance?.AddShake(0.55f);

            if (_player != null && Vector3.Distance(transform.position, _player.position) <= slamRadius)
                _playerCombat?.ReceiveEnemyDamage(Mathf.RoundToInt(baseDamage * (_phaseTwoTriggered ? 1.35f : 1.1f)));

            yield return new WaitForSeconds(0.8f);
            _patternCooldown = _phaseTwoTriggered ? 2.0f : 3.0f;
            if (IsAlive()) _state = BossState.Chase;
        }

        private IEnumerator ChargeAttackRoutine()
        {
            if (_player == null) yield break;
            _state = BossState.TelegraphCharge;
            if (_agent != null && _agent.isOnNavMesh) _agent.isStopped = true;
            Vector3 dir = _player.position - transform.position;
            dir.y = 0f;
            if (dir.sqrMagnitude < 0.001f) dir = transform.forward;
            dir.Normalize();
            transform.rotation = Quaternion.LookRotation(dir);
            if (animator != null) animator.SetTrigger("Roar");
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.bossRoar);
            yield return new WaitForSeconds(0.75f);

            _state = BossState.Charge;
            float elapsed = 0f;
            float chargeSpeed = _phaseTwoTriggered ? 18f : 14f;
            bool hitPlayer = false;
            while (elapsed < 0.55f && IsAlive())
            {
                transform.position += dir * (chargeSpeed * Time.deltaTime);
                if (!hitPlayer && _player != null && Vector3.Distance(transform.position, _player.position) < 2.2f)
                {
                    hitPlayer = true;
                    _playerCombat?.ReceiveEnemyDamage(baseDamage);
                }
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
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.enemyHit, 0.85f);

            if (!_phaseTwoTriggered && _currentHp <= maxHp * 0.5f && _currentHp > 0)
            {
                _phaseTwoTriggered = true;
                if (rageAuraVfx != null) rageAuraVfx.Play();
                if (_agent != null) _agent.speed *= 1.25f;
                Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.bossRoar);
            }
            if (_currentHp <= 0)
            {
                _state = BossState.Dead;
                StopAllCoroutines();
                if (slamWarningDecal != null) slamWarningDecal.SetActive(false);
                if (_agent != null && _agent.isOnNavMesh) _agent.isStopped = true;
                if (animator != null) animator.SetTrigger("Die");
                if (grantCoinsOnDeath && Systems.SaveAndShopManager.Instance != null)
                {
                    bool leveled = Systems.SaveAndShopManager.Instance.AddRewards(rewardCoins, rewardXp);
                    if (leveled) Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.levelUpFanfare);
                }
                Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.victoryTheme);
                OnBossDefeated?.Invoke(this);
            }
        }
    }
}
