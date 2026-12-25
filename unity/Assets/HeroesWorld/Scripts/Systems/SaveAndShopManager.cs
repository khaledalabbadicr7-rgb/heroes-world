using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using HeroesWorld.Data;

namespace HeroesWorld.Systems
{
    [Serializable]
    public class PlayerSaveData
    {
        public int coins = 140;
        public int xp = 0;
        public int level = 1;
        public string selectedHeroId = "teoman";
        public OutfitStyle selectedStyle = OutfitStyle.Rural;
        public List<string> ownedWeapons = new() { "wood_blade", "steel_sword" };
        public string equippedWeaponId = "steel_sword";
        public int potions = 2;
        public int armorLevel = 0;
        public int bootsLevel = 0;
        public int charmLevel = 0;
        public int unlockedStage = 1;
    }

    public class SaveAndShopManager : MonoBehaviour
    {
        public static SaveAndShopManager Instance { get; private set; }
        public PlayerSaveData CurrentSave { get; private set; } = new();

        private string SavePath => Path.Combine(Application.persistentDataPath, "heroes_world_save.json");

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Load();
        }

        public void Save()
        {
            try { File.WriteAllText(SavePath, JsonUtility.ToJson(CurrentSave, true)); }
            catch (Exception e) { Debug.LogWarning($"Save failed: {e.Message}"); }
        }

        public void Load()
        {
            if (!File.Exists(SavePath)) return;
            try { CurrentSave = JsonUtility.FromJson<PlayerSaveData>(File.ReadAllText(SavePath)) ?? new PlayerSaveData(); }
            catch { CurrentSave = new PlayerSaveData(); }
        }

        public event Action<int> OnLevelUp;
        public event Action OnSaveChanged;

        public void AddCoins(int amount)
        {
            if (amount == 0) return;
            CurrentSave.coins = Mathf.Max(0, CurrentSave.coins + amount);
            Save();
            OnSaveChanged?.Invoke();
        }

        public bool AddRewards(int coins, int xp)
        {
            CurrentSave.coins = Mathf.Max(0, CurrentSave.coins + coins);
            CurrentSave.xp = Mathf.Max(0, CurrentSave.xp + xp);
            bool leveledUp = false;
            int needed = GetXpForNextLevel(CurrentSave.level);
            while (CurrentSave.xp >= needed)
            {
                CurrentSave.xp -= needed;
                CurrentSave.level++;
                leveledUp = true;
                needed = GetXpForNextLevel(CurrentSave.level);
            }
            Save();
            OnSaveChanged?.Invoke();
            if (leveledUp) OnLevelUp?.Invoke(CurrentSave.level);
            return leveledUp;
        }

        public static int GetXpForNextLevel(int level) => 70 + Mathf.Max(0, level - 1) * 45;

        public bool BuyOrEquipWeapon(string weaponId)
        {
            var weapon = GameDatabase.GetWeapon(weaponId);
            if (CurrentSave.ownedWeapons.Contains(weaponId))
            {
                CurrentSave.equippedWeaponId = weaponId;
                Save();
                OnSaveChanged?.Invoke();
                return true;
            }
            if (CurrentSave.coins < weapon.price) return false;
            CurrentSave.coins -= weapon.price;
            CurrentSave.ownedWeapons.Add(weaponId);
            CurrentSave.equippedWeaponId = weaponId;
            Save();
            OnSaveChanged?.Invoke();
            return true;
        }

        public bool BuyPotion(int price = 40)
        {
            if (CurrentSave.coins < price) return false;
            CurrentSave.coins -= price;
            CurrentSave.potions++;
            Save();
            OnSaveChanged?.Invoke();
            return true;
        }

        public int GetArmorUpgradeCost() => 90 + CurrentSave.armorLevel * 75;
        public int GetBootsUpgradeCost() => 85 + CurrentSave.bootsLevel * 70;
        public int GetCharmUpgradeCost() => 110 + CurrentSave.charmLevel * 90;

        public bool BuyArmorUpgrade(int maxLevel = 10)
        {
            int cost = GetArmorUpgradeCost();
            if (CurrentSave.armorLevel >= maxLevel || CurrentSave.coins < cost) return false;
            CurrentSave.coins -= cost;
            CurrentSave.armorLevel++;
            Save();
            OnSaveChanged?.Invoke();
            return true;
        }

        public bool BuyBootsUpgrade(int maxLevel = 10)
        {
            int cost = GetBootsUpgradeCost();
            if (CurrentSave.bootsLevel >= maxLevel || CurrentSave.coins < cost) return false;
            CurrentSave.coins -= cost;
            CurrentSave.bootsLevel++;
            Save();
            OnSaveChanged?.Invoke();
            return true;
        }

        public bool BuyCharmUpgrade(int maxLevel = 10)
        {
            int cost = GetCharmUpgradeCost();
            if (CurrentSave.charmLevel >= maxLevel || CurrentSave.coins < cost) return false;
            CurrentSave.coins -= cost;
            CurrentSave.charmLevel++;
            Save();
            OnSaveChanged?.Invoke();
            return true;
        }
    }
}
