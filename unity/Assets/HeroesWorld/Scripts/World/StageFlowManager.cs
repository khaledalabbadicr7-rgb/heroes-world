using System.Collections.Generic;
using UnityEngine;
using HeroesWorld.AI;
using HeroesWorld.Data;
using HeroesWorld.Systems;

namespace HeroesWorld.World
{
    /// <summary>
    /// يدير تقدم المراحل الخمس: 3 موجات من الوحوش الصغيرة ← ظهور زعيم المرحلة ← توزيع المكافآت وفتح المرحلة التالية.
    /// </summary>
    public class StageFlowManager : MonoBehaviour
    {
        public int activeStageNumber = 1;
        [SerializeField] private int wavesPerStage = 3;
        [SerializeField] private int enemiesPerWave = 5;
        [SerializeField] private Transform[] spawnPoints;
        [SerializeField] private GameObject smallEnemyPrefab;
        [SerializeField] private GameObject bossPrefab;

        private int _currentWave;
        private bool _bossSpawned;
        private readonly List<SmallEnemyAI> _aliveEnemies = new();

        public event System.Action<int, int> OnWaveStarted;
        public event System.Action<BossEnemyAI> OnBossSpawned;
        public event System.Action<StageDefinition> OnStageCleared;

        public void StartStage(int stageNumber)
        {
            activeStageNumber = Mathf.Clamp(stageNumber, 1, GameDatabase.Stages.Count);
            _currentWave = 0;
            _bossSpawned = false;
            SpawnNextWave();
        }

        private void SpawnNextWave()
        {
            _currentWave++;
            _aliveEnemies.Clear();
            OnWaveStarted?.Invoke(_currentWave, wavesPerStage);

            if (smallEnemyPrefab == null || spawnPoints == null || spawnPoints.Length == 0) return;

            int count = enemiesPerWave + (activeStageNumber - 1);
            for (int i = 0; i < count; i++)
            {
                Transform pt = spawnPoints[i % spawnPoints.Length];
                GameObject go = Instantiate(smallEnemyPrefab, pt.position + Random.insideUnitSphere * 1.5f, Quaternion.identity);
                if (go.TryGetComponent<SmallEnemyAI>(out var ai))
                {
                    ai.maxHp = Mathf.RoundToInt(ai.maxHp * (1f + (activeStageNumber - 1) * 0.45f));
                    ai.damage = Mathf.RoundToInt(ai.damage * (1f + (activeStageNumber - 1) * 0.3f));
                    ai.OnDefeated += HandleEnemyDefeated;
                    _aliveEnemies.Add(ai);
                }
            }
        }

        private void HandleEnemyDefeated(SmallEnemyAI enemy)
        {
            _aliveEnemies.Remove(enemy);
            if (_aliveEnemies.Count == 0)
            {
                if (_currentWave < wavesPerStage) SpawnNextWave();
                else if (!_bossSpawned) SpawnStageBoss();
            }
        }

        private void SpawnStageBoss()
        {
            _bossSpawned = true;
            var stageDef = GameDatabase.Stages.Find(s => s.stageNumber == activeStageNumber) ?? GameDatabase.Stages[0];
            if (bossPrefab == null || spawnPoints == null || spawnPoints.Length == 0) return;

            GameObject go = Instantiate(bossPrefab, spawnPoints[0].position, Quaternion.identity);
            if (go.TryGetComponent<BossEnemyAI>(out var boss))
            {
                boss.bossNameAr = stageDef.bossNameAr;
                boss.maxHp = stageDef.bossMaxHp;
                boss.rewardCoins = stageDef.rewardCoins;
                boss.rewardXp = stageDef.rewardXp;
                boss.grantCoinsOnDeath = false;
                boss.OnBossDefeated += _ => NotifyBossDefeated();
                OnBossSpawned?.Invoke(boss);
            }
        }

        public void NotifyBossDefeated()
        {
            var stageDef = GameDatabase.Stages.Find(s => s.stageNumber == activeStageNumber) ?? GameDatabase.Stages[0];
            if (SaveAndShopManager.Instance != null)
            {
                var s = SaveAndShopManager.Instance.CurrentSave;
                if (activeStageNumber >= s.unlockedStage && activeStageNumber < GameDatabase.Stages.Count)
                    s.unlockedStage = activeStageNumber + 1;
                bool leveled = SaveAndShopManager.Instance.AddRewards(stageDef.rewardCoins, stageDef.rewardXp);
                if (leveled) Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.levelUpFanfare);
            }
            OnStageCleared?.Invoke(stageDef);
        }
    }
}
