using UnityEngine;
using HeroesWorld.Systems;

namespace HeroesWorld.World
{
    /// <summary>
    /// صناديق الكنوز المنتشرة في العالم المفتوح — يُفتح غطاؤها عند اقتراب البطل وتمنحه عملات ونقاط قوة.
    /// </summary>
    public class TreasureChest : MonoBehaviour
    {
        public int coinReward = 120;
        public int xpReward = 55;
        public float openRadius = 2.6f;
        [SerializeField] private Transform lidPivot;
        [SerializeField] private ParticleSystem openVfx;

        private bool _opened;
        private Transform _player;

        private void Start()
        {
            var pc = FindFirstObjectByType<Combat.CombatController>();
            if (pc != null) _player = pc.transform;
        }

        private void Update()
        {
            if (_opened && lidPivot != null)
            {
                lidPivot.localRotation = Quaternion.Slerp(lidPivot.localRotation, Quaternion.Euler(-105f, 0f, 0f), Time.deltaTime * 6f);
                return;
            }
            if (_player != null && Vector3.Distance(transform.position, _player.position) <= openRadius)
            {
                OpenChest();
            }
        }

        public void OpenChest()
        {
            if (_opened) return;
            _opened = true;
            if (openVfx != null) openVfx.Play();
            if (SaveAndShopManager.Instance != null)
            {
                bool leveled = SaveAndShopManager.Instance.AddRewards(coinReward, xpReward);
                Audio.AudioManager.Instance?.PlaySfx(leveled ? Audio.AudioManager.Instance.levelUpFanfare : Audio.AudioManager.Instance.coinPickup);
            }
        }
    }
}
