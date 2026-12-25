using UnityEngine;
using UnityEngine.AI;
using HeroesWorld.Combat;
using HeroesWorld.Systems;

namespace HeroesWorld.AI
{
    /// <summary>
    /// ذكاء اصطناعي للوحوش الصغيرة في المراحل والعالم المفتوح:
    /// ملاحقة، هجوم قريب أو بعيد، تراجع عند الضربة (Knockback)، وميض إصابة، وإسقاط عملات ونقاط قوة.
    /// </summary>
    public class SmallEnemyAI : MonoBehaviour, IDamageable
    {
        [Header("Stats")]
        public string enemyNameAr = "سلايم بلوري";
        public int maxHp = 65;
        public int damage = 12;
        public float aggroRange = 18f;
        public float attackRange = 2.0f;
        public float attackCooldown = 1.4f;
        public int rewardCoins = 16;
        public int rewardXp = 18;

        [Header("Drops")]
        [SerializeField] private GameObject coinDropPrefab;
        [SerializeField] private GameObject powerOrbPrefab;
        [SerializeField] private Animator animator;
        [SerializeField] private Renderer bodyRenderer;

        private int _currentHp;
        private float _atkTimer;
        private Transform _player;
        private CombatController _playerCombat;
        private NavMeshAgent _agent;
        private Color _originalColor = Color.white;
        private float _flashTimer;
        private bool _isDead;

        public event System.Action<SmallEnemyAI> OnDefeated;

        public bool IsAlive() => !_isDead && _currentHp > 0;
        public Transform GetTransform() => transform;

        private void Awake()
        {
            _currentHp = maxHp;
            _agent = GetComponent<NavMeshAgent>();
            if (bodyRenderer != null && bodyRenderer.material.HasProperty("_BaseColor"))
                _originalColor = bodyRenderer.material.GetColor("_BaseColor");
        }

        private void Start()
        {
            var pc = FindFirstObjectByType<CombatController>();
            if (pc != null) { _player = pc.transform; _playerCombat = pc; }
        }

        private void Update()
        {
            if (_isDead || _player == null) return;

            if (_flashTimer > 0f)
            {
                _flashTimer -= Time.deltaTime;
                if (_flashTimer <= 0f && bodyRenderer != null && bodyRenderer.material.HasProperty("_BaseColor"))
                    bodyRenderer.material.SetColor("_BaseColor", _originalColor);
            }

            _atkTimer = Mathf.Max(0f, _atkTimer - Time.deltaTime);
            float dist = Vector3.Distance(transform.position, _player.position);

            if (dist <= aggroRange && dist > attackRange)
            {
                if (_agent != null && _agent.isOnNavMesh)
                {
                    _agent.isStopped = false;
                    _agent.SetDestination(_player.position);
                }
                else
                {
                    Vector3 dir = (_player.position - transform.position).normalized;
                    dir.y = 0f;
                    transform.position += dir * (3.6f * Time.deltaTime);
                    transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(dir), Time.deltaTime * 8f);
                }
                if (animator != null) animator.SetFloat("Speed", 1f);
            }
            else if (dist <= attackRange)
            {
                if (_agent != null && _agent.isOnNavMesh) _agent.isStopped = true;
                if (animator != null) animator.SetFloat("Speed", 0f);
                if (_atkTimer <= 0f)
                {
                    _atkTimer = attackCooldown;
                    if (animator != null) animator.SetTrigger("Attack");
                    _playerCombat?.ReceiveEnemyDamage(damage);
                }
            }
        }

        public void TakeDamage(int amount, Vector3 hitDirection, bool isHeavyOrCrit)
        {
            if (_isDead) return;
            _currentHp = Mathf.Max(0, _currentHp - amount);
            _flashTimer = 0.12f;
            if (bodyRenderer != null && bodyRenderer.material.HasProperty("_BaseColor"))
                bodyRenderer.material.SetColor("_BaseColor", Color.white);
            Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.enemyHit, 0.7f);

            // دفع للخلف حسب قوة الضربة (خاصة مع الركلة الإعصارية والضربة الثقيلة!)
            transform.position += hitDirection.normalized * (isHeavyOrCrit ? 1.4f : 0.65f);

            if (_currentHp <= 0) Die();
        }

        private void Die()
        {
            _isDead = true;
            if (SaveAndShopManager.Instance != null)
            {
                bool leveled = SaveAndShopManager.Instance.AddRewards(rewardCoins, rewardXp);
                if (leveled) Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.levelUpFanfare);
            }

            if (coinDropPrefab != null) Instantiate(coinDropPrefab, transform.position + Vector3.up * 0.6f, Quaternion.identity);
            if (powerOrbPrefab != null && Random.value < 0.35f) Instantiate(powerOrbPrefab, transform.position + Vector3.up * 0.8f + Vector3.right * 0.6f, Quaternion.identity);

            OnDefeated?.Invoke(this);
            Destroy(gameObject, 0.08f);
        }
    }
}
