using UnityEngine;
using HeroesWorld.Combat;

namespace HeroesWorld.World
{
    public enum BiomeType { SanctuaryVillage, EmeraldForest, GoldenDesert, AncientRuins, VolcanicCitadel }

    /// <summary>
    /// يدير العالم المفتوح: نافورة الشفاء في القرية الآمنة، و4 مناطق حيوية (الغابة، الصحراء، الأطلال، البركان)
    /// مع تبديل ناعم للضباب ولون الشمس لإحساس بصري يشبه Ghost of Tsushima و Elden Ring.
    /// </summary>
    public class OpenWorldBiomeManager : MonoBehaviour
    {
        [Header("Atmosphere Settings")]
        [SerializeField] private Light sunLight;
        [SerializeField] private Transform player;
        [SerializeField] private CombatController playerCombat;
        [SerializeField] private Transform villageFountain;
        [SerializeField] private float villageHealRadius = 14f;
        [SerializeField] private float atmosphereBlendSpeed = 2.5f;

        [Header("Biome Colors")]
        public Color forestFog = new(0.68f, 0.78f, 0.62f);
        public Color desertFog = new(0.88f, 0.74f, 0.48f);
        public Color ruinsFog = new(0.22f, 0.34f, 0.50f);
        public Color volcanoFog = new(0.38f, 0.14f, 0.10f);

        public BiomeType CurrentBiome { get; private set; } = BiomeType.SanctuaryVillage;

        private void Start()
        {
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.011f;
        }

        private void Update()
        {
            if (player == null) return;

            Vector3 p = player.position;
            if (villageFountain != null && Vector3.Distance(p, villageFountain.position) <= villageHealRadius)
            {
                CurrentBiome = BiomeType.SanctuaryVillage;
                // شفاء مجاني لطيف أثناء الوقوف قرب نافورة القرية الآمنة
                if (playerCombat != null && playerCombat.CurrentHp < playerCombat.MaxHp && Time.frameCount % 30 == 0)
                    playerCombat.HealPercent(0.05f);
            }
            else if (p.x < 0 && p.z < 0) CurrentBiome = BiomeType.EmeraldForest;
            else if (p.x >= 0 && p.z < 0) CurrentBiome = BiomeType.GoldenDesert;
            else if (p.x < 0 && p.z >= 0) CurrentBiome = BiomeType.AncientRuins;
            else CurrentBiome = BiomeType.VolcanicCitadel;

            Color targetFog = CurrentBiome switch
            {
                BiomeType.GoldenDesert => desertFog,
                BiomeType.AncientRuins => ruinsFog,
                BiomeType.VolcanicCitadel => volcanoFog,
                _ => forestFog
            };
            Color targetSun = CurrentBiome switch
            {
                BiomeType.AncientRuins => new Color(0.68f, 0.82f, 1.0f),
                BiomeType.VolcanicCitadel => new Color(1.0f, 0.58f, 0.36f),
                _ => new Color(1.0f, 0.90f, 0.72f)
            };

            RenderSettings.fogColor = Color.Lerp(RenderSettings.fogColor, targetFog, Time.deltaTime * atmosphereBlendSpeed);
            if (sunLight != null) sunLight.color = Color.Lerp(sunLight.color, targetSun, Time.deltaTime * atmosphereBlendSpeed);
        }
    }
}
