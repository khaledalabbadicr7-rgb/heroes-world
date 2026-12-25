using UnityEngine;
using UnityEngine.EventSystems;
using HeroesWorld.Combat;

namespace HeroesWorld.UI
{
    /// <summary>
    /// عصا تحكم لمس متعددة اللمس لنظامي Android و iOS — تتصل مباشرة بـ CombatController.
    /// </summary>
    public class VirtualJoystick : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler
    {
        [SerializeField] private RectTransform background;
        [SerializeField] private RectTransform knob;
        [SerializeField] private float handleRange = 55f;
        [SerializeField] private CombatController player;

        public Vector2 InputDirection { get; private set; }

        public void OnPointerDown(PointerEventData eventData) => OnDrag(eventData);

        public void OnDrag(PointerEventData eventData)
        {
            if (background == null || knob == null) return;
            RectTransformUtility.ScreenPointToLocalPointInRectangle(background, eventData.position, eventData.pressEventCamera, out Vector2 pos);
            Vector2 normalized = Vector2.ClampMagnitude(pos / handleRange, 1f);
            knob.anchoredPosition = normalized * handleRange;
            InputDirection = normalized;
            player?.SetMoveInput(normalized);
        }

        public void OnPointerUp(PointerEventData eventData)
        {
            if (knob != null) knob.anchoredPosition = Vector2.zero;
            InputDirection = Vector2.zero;
            player?.SetMoveInput(Vector2.zero);
        }
    }
}
