using UnityEngine;
using UnityEngine.EventSystems;
using HeroesWorld.Camera;

namespace HeroesWorld.UI
{
    /// <summary>
    /// منطقة سحب باللمس لتدوير الكاميرا 360° حول البطل بأسلوب Genshin Impact.
    /// </summary>
    public class CameraOrbitDragZone : MonoBehaviour, IDragHandler
    {
        [SerializeField] private ThirdPersonLockOnCamera orbitCamera;

        public void OnDrag(PointerEventData eventData)
        {
            orbitCamera?.AddOrbitDelta(eventData.delta);
        }
    }
}
