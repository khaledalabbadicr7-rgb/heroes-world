using System;
using System.Collections.Generic;
using UnityEngine;

namespace HeroesWorld.Data
{
    public enum HeroGender { Female, Male }
    public enum OutfitStyle { Rural, Urban, Villager }
    public enum WeaponType { Melee, Ranged }

    [Serializable]
    public class HeroDefinition
    {
        public string id;
        public string displayNameAr;
        public HeroGender gender;
        public string roleAr;
        public int baseHp;
        public int baseAtk;
        public float moveSpeed;
        public float critChance;
        public float dashCooldown;
        public Color signatureAura;
        public bool isAcrobat;
    }

    [Serializable]
    public class WeaponDefinition
    {
        public string id;
        public string displayNameAr;
        public int price;
        public WeaponType type;
        public int bonusDamage;
        public float range;
        public float attackCooldown;
        public Color auraColor;
        public bool emitsLightning;
    }

    [Serializable]
    public class StageDefinition
    {
        public int stageNumber;
        public string displayNameAr;
        public string bossNameAr;
        public int bossMaxHp;
        public int rewardCoins;
        public int rewardXp;
    }

    /// <summary>
    /// قاعدة البيانات المركزية لجميع أبطال «أرض الأبطال» وأسلحتهم ومراحلهم.
    /// اربط مجسمات VRoid/Mixamo لكل بطل عبر الـ id المطابق.
    /// </summary>
    public static class GameDatabase
    {
        public static readonly List<HeroDefinition> Heroes = new()
        {
            // بطلات (4)
            new HeroDefinition { id = "lucy",     displayNameAr = "لوسي",          gender = HeroGender.Female, roleAr = "مبارزة رشيقة",           baseHp = 125, baseAtk = 24, moveSpeed = 6.6f, critChance = 0.16f, dashCooldown = 2.0f, signatureAura = new Color(0.20f, 0.90f, 0.65f) },
            new HeroDefinition { id = "bousy",    displayNameAr = "بوسي",          gender = HeroGender.Female, roleAr = "صيادة سريعة الضربات",    baseHp = 118, baseAtk = 23, moveSpeed = 7.0f, critChance = 0.25f, dashCooldown = 1.8f, signatureAura = new Color(0.65f, 0.95f, 0.25f) },
            new HeroDefinition { id = "lolita",   displayNameAr = "لوليتا",        gender = HeroGender.Female, roleAr = "ساحرة الطاقة النجمية",   baseHp = 116, baseAtk = 28, moveSpeed = 6.3f, critChance = 0.19f, dashCooldown = 2.0f, signatureAura = new Color(0.75f, 0.45f, 1.00f) },
            new HeroDefinition { id = "misa",     displayNameAr = "ميسا",          gender = HeroGender.Female, roleAr = "حارسة الفجر المدرعة",    baseHp = 165, baseAtk = 22, moveSpeed = 6.0f, critChance = 0.12f, dashCooldown = 2.3f, signatureAura = new Color(1.00f, 0.88f, 0.35f) },
            // أبطال (4)
            new HeroDefinition { id = "teoman",   displayNameAr = "تيومان",        gender = HeroGender.Male,   roleAr = "محارب السيف الذهبي",     baseHp = 148, baseAtk = 32, moveSpeed = 6.2f, critChance = 0.16f, dashCooldown = 2.2f, signatureAura = new Color(1.00f, 0.55f, 0.15f) },
            new HeroDefinition { id = "bedromen", displayNameAr = "بيدرومين",      gender = HeroGender.Male,   roleAr = "عملاق الفأس الأسطوري",   baseHp = 190, baseAtk = 28, moveSpeed = 5.7f, critChance = 0.12f, dashCooldown = 2.5f, signatureAura = new Color(0.98f, 0.42f, 0.20f) },
            new HeroDefinition { id = "noyan",    displayNameAr = "نويان",         gender = HeroGender.Male,   roleAr = "قناص رمح البرق",         baseHp = 135, baseAtk = 27, moveSpeed = 6.5f, critChance = 0.21f, dashCooldown = 1.9f, signatureAura = new Color(0.25f, 0.80f, 1.00f) },
            new HeroDefinition { id = "sezen",    displayNameAr = "سيزن أكروبات",  gender = HeroGender.Male,   roleAr = "بهلوان الخناجر الذهبية", baseHp = 122, baseAtk = 25, moveSpeed = 7.6f, critChance = 0.23f, dashCooldown = 1.3f, signatureAura = new Color(1.00f, 0.82f, 0.18f), isAcrobat = true },
        };

        public static readonly List<WeaponDefinition> Weapons = new()
        {
            new WeaponDefinition { id = "wood_blade",      displayNameAr = "خنجر البداية",         price = 0,    type = WeaponType.Melee,  bonusDamage = 14, range = 2.6f, attackCooldown = 0.34f, auraColor = new Color(0.85f, 0.92f, 1f), emitsLightning = false },
            new WeaponDefinition { id = "steel_sword",     displayNameAr = "السيف الفولاذي",       price = 120,  type = WeaponType.Melee,  bonusDamage = 26, range = 3.1f, attackCooldown = 0.36f, auraColor = new Color(0.45f, 0.82f, 1f), emitsLightning = true },
            new WeaponDefinition { id = "battle_axe",      displayNameAr = "فأس المحارب",          price = 260,  type = WeaponType.Melee,  bonusDamage = 44, range = 3.4f, attackCooldown = 0.52f, auraColor = new Color(1.00f, 0.52f, 0.15f), emitsLightning = false },
            new WeaponDefinition { id = "hunter_bow",      displayNameAr = "قوس الصياد",           price = 380,  type = WeaponType.Ranged, bonusDamage = 26, range = 16f,  attackCooldown = 0.32f, auraColor = new Color(0.95f, 0.90f, 0.30f), emitsLightning = false },
            new WeaponDefinition { id = "lightning_spear", displayNameAr = "رمح البرق",            price = 560,  type = WeaponType.Melee,  bonusDamage = 52, range = 4.2f, attackCooldown = 0.38f, auraColor = new Color(0.20f, 0.86f, 1.00f), emitsLightning = true },
            new WeaponDefinition { id = "magic_staff",     displayNameAr = "عصا النور السحرية",    price = 780,  type = WeaponType.Ranged, bonusDamage = 46, range = 18f,  attackCooldown = 0.44f, auraColor = new Color(0.78f, 0.45f, 1.00f), emitsLightning = true },
            new WeaponDefinition { id = "golden_blades",   displayNameAr = "السيف الذهبي المزدوج", price = 1100, type = WeaponType.Melee,  bonusDamage = 64, range = 3.5f, attackCooldown = 0.28f, auraColor = new Color(1.00f, 0.84f, 0.20f), emitsLightning = true },
            new WeaponDefinition { id = "star_cannon",     displayNameAr = "مدفع النجوم",          price = 1550, type = WeaponType.Ranged, bonusDamage = 98, range = 20f,  attackCooldown = 0.58f, auraColor = new Color(1.00f, 0.72f, 0.25f), emitsLightning = true },
        };

        public static readonly List<StageDefinition> Stages = new()
        {
            new StageDefinition { stageNumber = 1, displayNameAr = "وادي السهول الخضراء",   bossNameAr = "غول الغابة الأكبر",     bossMaxHp = 560,  rewardCoins = 180, rewardXp = 120 },
            new StageDefinition { stageNumber = 2, displayNameAr = "القرية المهجورة",        bossNameAr = "قائد قطاع الطرق",       bossMaxHp = 880,  rewardCoins = 290, rewardXp = 180 },
            new StageDefinition { stageNumber = 3, displayNameAr = "كثبان الصحراء الذهبية",  bossNameAr = "عقرب الرمال العملاق",   bossMaxHp = 1280, rewardCoins = 430, rewardXp = 250 },
            new StageDefinition { stageNumber = 4, displayNameAr = "أطلال المدينة القديمة",  bossNameAr = "حارس الحجر الأسطوري",   bossMaxHp = 1780, rewardCoins = 620, rewardXp = 340 },
            new StageDefinition { stageNumber = 5, displayNameAr = "قلعة البركان المظلم",    bossNameAr = "ملك التنانين القرمزي",  bossMaxHp = 2500, rewardCoins = 950, rewardXp = 500 },
        };

        public static HeroDefinition GetHero(string id) => Heroes.Find(h => h.id == id) ?? Heroes[0];
        public static WeaponDefinition GetWeapon(string id) => Weapons.Find(w => w.id == id) ?? Weapons[0];
    }
}
