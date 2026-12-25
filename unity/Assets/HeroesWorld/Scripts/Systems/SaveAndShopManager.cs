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

        public void AddCoins(int amount) { CurrentSave.coins += amount; Save(); }

        public bool BuyOrEquipWeapon(string weaponId)
        {
            var weapon = GameDatabase.GetWeapon(weaponId);
            if (CurrentSave.ownedWeapons.Contains(weaponId))
            {
                CurrentSave.equippedWeaponId = weaponId; Save(); return true;
            }
            if (CurrentSave.coins < weapon.price) return false;
            CurrentSave.coins -= weapon.price;
            CurrentSave.ownedWeapons.Add(weaponId);
            CurrentSave.equippedWeaponId = weaponId;
            Save();
            return true;
        }
    }
}
