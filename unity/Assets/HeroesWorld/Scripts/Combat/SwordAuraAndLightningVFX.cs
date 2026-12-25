using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace HeroesWorld.Combat
{
    /// <summary>
    /// نظام هالة السيف + شرارات البرق المتشعبة التي تنطلق من طرف السيف نحو العدو.
    /// اربط swordTip بطرف نصل السيف داخل مجسم الشخصية في Unity، وأضف TrailRenderer + PointLight.
    /// </summary>
    public class SwordAuraAndLightningVFX : MonoBehaviour
    {
        [Header("Sword References")]
        [SerializeField] private Transform swordTip;
        [SerializeField] private TrailRenderer swordTrail;
        [SerializeField] private Light swordAuraLight;
        [SerializeField] private ParticleSystem chargeAuraParticles;
        [SerializeField] private Renderer bladeRenderer;

        [Header("Lightning Arc Settings")]
        [SerializeField] private Material lightningMaterial;
        [SerializeField] private int segmentsPerBolt = 14;
        [SerializeField] private float boltJitter = 0.28f;
        [SerializeField] private float boltDuration = 0.14f;
        [SerializeField] private float boltWidth = 0.12f;
        [SerializeField] private int maxChainTargets = 3;

        private Color _activeColor = new(0.25f, 0.85f, 1f);
        private float _auraIntensity;
        private readonly List<LineRenderer> _activeBolts = new();
        private static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");

        private void Awake()
        {
            SetAuraColor(_activeColor);
            SetAuraActive(false);
        }

        private void Update()
        {
            // تلاشي ناعم لإضاءة وهالة السيف بعد انتهاء الضربة
            float targetLight = _auraIntensity * 4.5f;
            if (swordAuraLight != null)
            {
                swordAuraLight.intensity = Mathf.Lerp(swordAuraLight.intensity, targetLight, Time.deltaTime * 12f);
            }
            _auraIntensity = Mathf.Max(0f, _auraIntensity - Time.deltaTime * 1.8f);
        }

        public void SetAuraColor(Color color)
        {
            _activeColor = color;
            if (swordTrail != null)
            {
                Gradient g = new();
                g.SetKeys(
                    new[] { new GradientColorKey(Color.white, 0f), new GradientColorKey(color, 0.35f), new GradientColorKey(color * 0.6f, 1f) },
                    new[] { new GradientAlphaKey(0.95f, 0f), new GradientAlphaKey(0.65f, 0.5f), new GradientAlphaKey(0f, 1f) }
                );
                swordTrail.colorGradient = g;
            }
            if (swordAuraLight != null) swordAuraLight.color = color;
            if (bladeRenderer != null && bladeRenderer.material.HasProperty(EmissionColorId))
            {
                bladeRenderer.material.EnableKeyword("_EMISSION");
                bladeRenderer.material.SetColor(EmissionColorId, color * 2.2f);
            }
        }

        public void SetAuraActive(bool active)
        {
            if (swordTrail != null) swordTrail.emitting = active;
            if (active) _auraIntensity = 1.0f;
            if (chargeAuraParticles != null)
            {
                if (active && !chargeAuraParticles.isPlaying) chargeAuraParticles.Play();
                else if (!active && chargeAuraParticles.isPlaying) chargeAuraParticles.Stop();
            }
        }

        /// <summary>توهّج قوي أثناء حركة رفع السيف وشحن الضربة الثقيلة.</summary>
        public void PulseHeavyRaiseAura(float normalizedCharge)
        {
            _auraIntensity = Mathf.Clamp01(0.6f + normalizedCharge * 1.4f);
            if (swordTrail != null) swordTrail.emitting = true;
            if (chargeAuraParticles != null && !chargeAuraParticles.isPlaying)
                chargeAuraParticles.Play();
        }

        /// <summary>إطلاق شرارة برق متشعبة من نصل السيف إلى العدو (وقد تنتقل للأعداء المجاورين).</summary>
        public void FireLightningArcToTargets(List<Transform> targets, Color? overrideColor = null)
        {
            if (swordTip == null || targets == null || targets.Count == 0) return;
            Color col = overrideColor ?? _activeColor;
            Vector3 origin = swordTip.position;
            int chainCount = Mathf.Min(maxChainTargets, targets.Count);

            for (int i = 0; i < chainCount; i++)
            {
                if (targets[i] == null) continue;
                Vector3 dst = targets[i].position + Vector3.up * 1.25f;
                StartCoroutine(SpawnBoltCoroutine(origin, dst, col));
                origin = dst; // انتقال الشرارة للعدو التالي كسلسلة كهربائية
            }
            _auraIntensity = 1.3f;
        }

        private IEnumerator SpawnBoltCoroutine(Vector3 start, Vector3 end, Color color)
        {
            GameObject go = new("LightningBolt");
            LineRenderer lr = go.AddComponent<LineRenderer>();
            lr.positionCount = segmentsPerBolt;
            lr.startWidth = boltWidth;
            lr.endWidth = boltWidth * 0.45f;
            lr.useWorldSpace = true;
            lr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            lr.receiveShadows = false;
            lr.material = lightningMaterial != null
                ? lightningMaterial
                : new Material(Shader.Find("Universal Render Pipeline/Unlit"));
            lr.startColor = Color.white;
            lr.endColor = color;
            if (lr.material.HasProperty("_BaseColor"))
                lr.material.SetColor("_BaseColor", color * 2.4f);

            _activeBolts.Add(lr);

            float elapsed = 0f;
            while (elapsed < boltDuration)
            {
                for (int i = 0; i < segmentsPerBolt; i++)
                {
                    float t = i / (float)(segmentsPerBolt - 1);
                    Vector3 pos = Vector3.Lerp(start, end, t);
                    if (i > 0 && i < segmentsPerBolt - 1)
                    {
                        float envelope = Mathf.Sin(t * Mathf.PI);
                        pos += Random.insideUnitSphere * (boltJitter * envelope);
                    }
                    lr.SetPosition(i, pos);
                }
                elapsed += Time.deltaTime;
                yield return null;
            }

            _activeBolts.Remove(lr);
            Destroy(go);
        }

        private void OnDestroy()
        {
            foreach (var lr in _activeBolts)
            {
                if (lr != null) Destroy(lr.gameObject);
            }
            _activeBolts.Clear();
        }
    }
}
