using System;
using System.Collections.Generic;
using UnityEngine;
using HeroesWorld.Data;
using HeroesWorld.Systems;
using HeroesWorld.Combat;

namespace HeroesWorld.Heroes
{
    [Serializable]
    public class HeroStyleEntry
    {
        public string heroId;
        public GameObject ruralPrefab;
        public GameObject urbanPrefab;
        public GameObject villagerPrefab;
    }

    [Serializable]
    public class WeaponPrefabEntry
    {
        public string weaponId;
        public GameObject weaponPrefab;
    }

    /// <summary>
    /// يدير التبديل الحي بين الأبطال الثمانية (لوسي، بوسي، لوليتا، ميسا، تيومان، بيدرومين، نويان، سيزن أكروبات)
    /// والأزياء الثلاثة (ريفي، متمدن، قروي) والأسلحة الثمانية داخل يد البطل.
    /// </summary>
    public class HeroRosterAndStyleManager : MonoBehaviour
    {
        [Header("Hero Model Variants (Drop VRoid/Mixamo Prefabs here)")]
        [SerializeField] private List<HeroStyleEntry> heroVariants = new();

        [Header("Weapon Prefabs (Drop 3D Weapon Prefabs here)")]
        [SerializeField] private List<WeaponPrefabEntry> weaponPrefabs = new();

        [Header("Attach Parents")]
        [SerializeField] private Transform modelContainer;
        [SerializeField] private Transform rightHandWeaponSocket;
        [SerializeField] private CombatController playerCombat;
        [SerializeField] private RuntimeAnimatorController sharedAnimatorController;

        private GameObject _activeModel;
        private GameObject _activeWeapon;

        private void Start()
        {
            ApplyCurrentLoadout();
        }

        public void SelectHero(string heroId)
        {
            if (SaveAndShopManager.Instance == null) return;
            SaveAndShopManager.Instance.CurrentSave.selectedHeroId = heroId;
            SaveAndShopManager.Instance.Save();
            ApplyCurrentLoadout();
        }

        public void SelectStyle(OutfitStyle style)
        {
            if (SaveAndShopManager.Instance == null) return;
            SaveAndShopManager.Instance.CurrentSave.selectedStyle = style;
            SaveAndShopManager.Instance.Save();
            ApplyCurrentLoadout();
        }

        public void EquipWeapon(string weaponId)
        {
            if (SaveAndShopManager.Instance == null) return;
            if (!SaveAndShopManager.Instance.BuyOrEquipWeapon(weaponId)) return;
            ApplyCurrentLoadout();
        }

        public void ApplyCurrentLoadout()
        {
            var save = SaveAndShopManager.Instance?.CurrentSave;
            if (save == null) return;

            // استبدال مجسم البطل حسب الاسم والزي
            if (_activeModel != null) Destroy(_activeModel);
            var entry = heroVariants.Find(e => e.heroId == save.selectedHeroId);
            if (entry != null && modelContainer != null)
            {
                GameObject prefab = save.selectedStyle switch
                {
                    OutfitStyle.Urban => entry.urbanPrefab != null ? entry.urbanPrefab : entry.ruralPrefab,
                    OutfitStyle.Villager => entry.villagerPrefab != null ? entry.villagerPrefab : entry.ruralPrefab,
                    _ => entry.ruralPrefab
                };
                if (prefab != null)
                {
                    _activeModel = Instantiate(prefab, modelContainer);
                    var modelAnimator = _activeModel.GetComponentInChildren<Animator>();
                    if (modelAnimator != null)
                    {
                        if (modelAnimator.runtimeAnimatorController == null && sharedAnimatorController != null)
                            modelAnimator.runtimeAnimatorController = sharedAnimatorController;
                        playerCombat?.SetAnimator(modelAnimator);
                    }
                }
            }

            // استبدال السلاح داخل يد البطل
            if (_activeWeapon != null) Destroy(_activeWeapon);
            var wEntry = weaponPrefabs.Find(w => w.weaponId == save.equippedWeaponId);
            if (wEntry != null && wEntry.weaponPrefab != null && rightHandWeaponSocket != null)
            {
                _activeWeapon = Instantiate(wEntry.weaponPrefab, rightHandWeaponSocket);
            }

            playerCombat?.RefreshLoadout();
        }
    }
}
