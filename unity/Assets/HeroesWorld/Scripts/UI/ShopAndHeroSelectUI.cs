using UnityEngine;
using UnityEngine.UI;
using HeroesWorld.Data;
using HeroesWorld.Heroes;
using HeroesWorld.Systems;

namespace HeroesWorld.UI
{
    /// <summary>
    /// متحكم واجهة اختيار البطل والمظهر ومتجر الأسلحة والترقيات.
    /// </summary>
    public class ShopAndHeroSelectUI : MonoBehaviour
    {
        [SerializeField] private HeroRosterAndStyleManager rosterManager;
        [SerializeField] private GameObject shopPanel;
        [SerializeField] private Text coinsText;
        [SerializeField] private Text selectedHeroTitle;
        [SerializeField] private Text levelAndPotionsText;
        [SerializeField] private Text armorCostText;
        [SerializeField] private Text bootsCostText;
        [SerializeField] private Text charmCostText;

        private void OnEnable()
        {
            if (SaveAndShopManager.Instance != null)
                SaveAndShopManager.Instance.OnSaveChanged += RefreshUI;
            RefreshUI();
        }

        private void OnDisable()
        {
            if (SaveAndShopManager.Instance != null)
                SaveAndShopManager.Instance.OnSaveChanged -= RefreshUI;
        }

        public void OpenShop() { if (shopPanel != null) shopPanel.SetActive(true); RefreshUI(); }
        public void CloseShop() { if (shopPanel != null) shopPanel.SetActive(false); RefreshUI(); }

        public void OnPickHero(string heroId) { rosterManager?.SelectHero(heroId); RefreshUI(); }
        public void OnPickStyleRural() { rosterManager?.SelectStyle(OutfitStyle.Rural); RefreshUI(); }
        public void OnPickStyleUrban() { rosterManager?.SelectStyle(OutfitStyle.Urban); RefreshUI(); }
        public void OnPickStyleVillager() { rosterManager?.SelectStyle(OutfitStyle.Villager); RefreshUI(); }
        public void OnBuyOrEquipWeapon(string weaponId) { rosterManager?.EquipWeapon(weaponId); RefreshUI(); }

        public void OnBuyPotion()
        {
            if (SaveAndShopManager.Instance != null && SaveAndShopManager.Instance.BuyPotion())
                RefreshUI();
        }

        public void OnBuyArmorUpgrade()
        {
            if (SaveAndShopManager.Instance != null && SaveAndShopManager.Instance.BuyArmorUpgrade())
            {
                rosterManager?.ApplyCurrentLoadout();
                RefreshUI();
            }
        }

        public void OnBuyBootsUpgrade()
        {
            if (SaveAndShopManager.Instance != null && SaveAndShopManager.Instance.BuyBootsUpgrade())
            {
                rosterManager?.ApplyCurrentLoadout();
                RefreshUI();
            }
        }

        public void OnBuyCharmUpgrade()
        {
            if (SaveAndShopManager.Instance != null && SaveAndShopManager.Instance.BuyCharmUpgrade())
            {
                rosterManager?.ApplyCurrentLoadout();
                RefreshUI();
            }
        }

        public void RefreshUI()
        {
            var mgr = SaveAndShopManager.Instance;
            var s = mgr?.CurrentSave;
            if (s == null) return;
            if (coinsText != null) coinsText.text = s.coins.ToString();
            if (selectedHeroTitle != null)
            {
                var h = GameDatabase.GetHero(s.selectedHeroId);
                selectedHeroTitle.text = $"{h.displayNameAr} — {h.roleAr}";
            }
            if (levelAndPotionsText != null)
                levelAndPotionsText.text = $"المستوى {s.level} | الجرعات {s.potions}";
            if (armorCostText != null)
                armorCostText.text = s.armorLevel >= 10 ? "أقصى" : mgr.GetArmorUpgradeCost().ToString();
            if (bootsCostText != null)
                bootsCostText.text = s.bootsLevel >= 10 ? "أقصى" : mgr.GetBootsUpgradeCost().ToString();
            if (charmCostText != null)
                charmCostText.text = s.charmLevel >= 10 ? "أقصى" : mgr.GetCharmUpgradeCost().ToString();
        }
    }
}
