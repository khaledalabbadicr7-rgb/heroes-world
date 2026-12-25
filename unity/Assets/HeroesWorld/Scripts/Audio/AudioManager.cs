using UnityEngine;

namespace HeroesWorld.Audio
{
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        [Header("Audio Sources")]
        [SerializeField] private AudioSource sfxSource;
        [SerializeField] private AudioSource musicSource;

        [Header("SFX Clips (Drag audio files here)")]
        public AudioClip swordSlash;
        public AudioClip heavyThunder;
        public AudioClip typhoonKick;
        public AudioClip dodgeWhoosh;
        public AudioClip enemyHit;
        public AudioClip coinPickup;
        public AudioClip levelUpFanfare;
        public AudioClip bossRoar;
        public AudioClip victoryTheme;

        public bool Muted { get; private set; }

        private void Awake()
        {
            if (Instance != null && Instance != this) { Destroy(gameObject); return; }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            if (sfxSource == null)
            {
                sfxSource = gameObject.AddComponent<AudioSource>();
                sfxSource.playOnAwake = false;
            }
            if (musicSource == null)
            {
                musicSource = gameObject.AddComponent<AudioSource>();
                musicSource.playOnAwake = false;
                musicSource.loop = true;
            }
        }

        public void PlaySfx(AudioClip clip, float volume = 1f)
        {
            if (Muted || clip == null || sfxSource == null) return;
            sfxSource.PlayOneShot(clip, volume);
        }

        public void ToggleMute()
        {
            Muted = !Muted;
            if (musicSource != null) musicSource.mute = Muted;
            if (sfxSource != null) sfxSource.mute = Muted;
        }
    }
}
