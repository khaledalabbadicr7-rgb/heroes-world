using UnityEngine;
using HeroesWorld.Combat;
using HeroesWorld.Systems;

namespace HeroesWorld.World
{
    public enum PickupKind { Coin, PowerOrb, HealthHeart }

    /// <summary>
    /// عناصر الجمع في العالم المفتوح والمراحل (عملات ذهبية، بلورات قوة، قلوب شفاء) مع جذب مغناطيسي ناعم للبطل.
    /// </summary>
    public class WorldPickup : MonoBehaviour
    {
        public PickupKind kind = PickupKind.Coin;
        public int value = 20;
        public float magnetRadius = 4.5f;
        public float collectRadius = 1.15f;

        private Transform _player;
        private CombatController _combat;
        private Vector3 _startPos;
        private float _phase;

        private void Start()
        {
            _startPos = transform.position;
            _phase = Random.value * Mathf.PI * 2f;
            var pc = FindFirstObjectByType<CombatController>();
            if (pc != null) { _player = pc.transform; _combat = pc; }
        }

        private void Update()
        {
            transform.Rotate(Vector3.up, 110f * Time.deltaTime, Space.World);
            float bob = Mathf.Sin(Time.time * 3.5f + _phase) * 0.22f;

            if (_player == null)
            {
                transform.position = _startPos + Vector3.up * bob;
                return;
            }

            float dist = Vector3.Distance(transform.position, _player.position);
            if (dist < magnetRadius)
            {
                transform.position = Vector3.MoveTowards(transform.position, _player.position + Vector3.up * 0.9f, 12f * Time.deltaTime);
            }
            else
            {
                transform.position = new Vector3(transform.position.x, _startPos.y + bob, transform.position.z);
            }

            if (dist <= collectRadius)
            {
                Collect();
            }
        }

        private void Collect()
        {
            switch (kind)
            {
                case PickupKind.Coin:
                    SaveAndShopManager.Instance?.AddCoins(value);
                    Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.coinPickup, 0.8f);
                    break;
                case PickupKind.PowerOrb:
                    if (SaveAndShopManager.Instance != null)
                    {
                        bool leveled = SaveAndShopManager.Instance.AddRewards(0, value);
                        Audio.AudioManager.Instance?.PlaySfx(leveled ? Audio.AudioManager.Instance.levelUpFanfare : Audio.AudioManager.Instance.coinPickup);
                    }
                    break;
                case PickupKind.HealthHeart:
                    _combat?.HealPercent(0.35f);
                    Audio.AudioManager.Instance?.PlaySfx(Audio.AudioManager.Instance.coinPickup, 0.7f);
                    break;
            }
            Destroy(gameObject);
        }
    }
}
