using UnityEngine;
using UnityEngine.UI;
using HeroesWorld.Combat;
using HeroesWorld.Camera;
using HeroesWorld.AI;
using HeroesWorld.Systems;

namespace HeroesWorld.UI
{
    /// <summary>
    /// ربط أزرار اللمس على الجوال بنظام القتال والكاميرا وشريط صحة الزعيم.
    /// </summary>
    public class MobileCombatHUD : MonoBehaviour
    {
        [SerializeField] private CombatController player;
        [SerializeField] private ThirdPersonLockOnCamera orbitCamera;
        [SerializeField] private BossEnemyAI activeBoss;

        [Header("UI Elements")]
        [SerializeField] private Slider playerHpSlider;
        [SerializeField] private GameObject bossPanel;
        [SerializeField] private Slider bossHpSlider;
        [SerializeField] private Text coinsText;

        private bool _holdingHeavy;

        private void Update()
        {
            if (player != null && playerHpSlider != null)
                playerHpSlider.value = player.MaxHp > 0 ? (float)player.CurrentHp / player.MaxHp : 0f;

            if (activeBoss != null && bossPanel != null && bossHpSlider != null)
            {
                bool show = activeBoss.IsAlive();
                bossPanel.SetActive(show);
                if (show) bossHpSlider.value = activeBoss.maxHp > 0 ? (float)activeBoss.CurrentHp / activeBoss.maxHp : 0f;
            }

            if (coinsText != null && SaveAndShopManager.Instance != null)
                coinsText.text = SaveAndShopManager.Instance.CurrentSave.coins.ToString();

            if (_holdingHeavy && player != null)
                player.HoldHeavyRaise(Time.deltaTime);
        }

        public void OnAttackButtonPressed() => player?.TriggerLightComboAttack();
        public void OnHeavyRaiseDown() => _holdingHeavy = true;
        public void OnHeavyRaiseUp() { _holdingHeavy = false; player?.ReleaseHeavySlam(); }
        public void OnDodgeButtonPressed() => player?.TriggerDodge();
        public void OnKickButtonPressed() => player?.TriggerTyphoonKick();
        public void OnCrouchButtonPressed() => player?.ToggleCrouch();
        public void OnSprintButtonPressed() => player?.ToggleSprint();
        public void OnBowButtonPressed() => player?.TriggerBow();
        public void OnLockOnButtonPressed() => orbitCamera?.ToggleLockOn();
        public void OnPotionPressed()
        {
            var save = SaveAndShopManager.Instance?.CurrentSave;
            if (save == null || save.potions <= 0 || player == null) return;
            save.potions--;
            player.HealPercent(0.55f);
            SaveAndShopManager.Instance.Save();
        }
    }
}
