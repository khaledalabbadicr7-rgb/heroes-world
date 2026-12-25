using UnityEngine;

namespace HeroesWorld.Animation
{
    /// <summary>
    /// يربط حدث OnAnimatorIK من كائن المجسم (Child VRoid/Mixamo Animator) إلى GhostMovementAndIKController
    /// لأن Unity يستدعي OnAnimatorIK فقط على نفس الـ GameObject الذي يحتوي Animator.
    /// </summary>
    [RequireComponent(typeof(Animator))]
    public class AnimatorIKRelay : MonoBehaviour
    {
        private GhostMovementAndIKController _owner;

        public void Initialize(GhostMovementAndIKController owner)
        {
            _owner = owner;
        }

        private void OnAnimatorIK(int layerIndex)
        {
            _owner?.EvaluateAnimatorIK(layerIndex);
        }
    }
}
