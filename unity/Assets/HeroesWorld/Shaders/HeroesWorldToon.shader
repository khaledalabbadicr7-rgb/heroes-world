Shader "HeroesWorld/URP Toon Cel Shader"
{
    Properties
    {
        _BaseColor ("Base Color", Color) = (1, 1, 1, 1)
        _BaseMap ("Albedo Texture", 2D) = "white" {}
        _ShadowColor ("Shadow Tint", Color) = (0.45, 0.48, 0.62, 1)
        _RampThreshold ("Cel Threshold", Range(0, 1)) = 0.48
        _RampSmooth ("Cel Smoothness", Range(0.001, 0.25)) = 0.04
        [HDR] _RimColor ("Rim Glow Color", Color) = (0.55, 0.85, 1.0, 1)
        _RimPower ("Rim Power", Range(1, 8)) = 3.2
        [HDR] _EmissionColor ("Sword / Aura Emission", Color) = (0, 0, 0, 1)
    }

    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry" }
        LOD 200

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode"="UniversalForward" }

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile_fog

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS   : NORMAL;
                float2 uv         : TEXCOORD0;
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float2 uv         : TEXCOORD0;
                float3 normalWS   : TEXCOORD1;
                float3 viewDirWS  : TEXCOORD2;
                float4 shadowCoord: TEXCOORD3;
                float  fogFactor  : TEXCOORD4;
            };

            TEXTURE2D(_BaseMap);
            SAMPLER(sampler_BaseMap);

            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor;
                float4 _BaseMap_ST;
                float4 _ShadowColor;
                float  _RampThreshold;
                float  _RampSmooth;
                float4 _RimColor;
                float  _RimPower;
                float4 _EmissionColor;
            CBUFFER_END

            Varyings vert(Attributes IN)
            {
                Varyings OUT;
                VertexPositionInputs posInputs = GetVertexPositionInputs(IN.positionOS.xyz);
                OUT.positionCS = posInputs.positionCS;
                OUT.uv = TRANSFORM_TEX(IN.uv, _BaseMap);
                OUT.normalWS = TransformObjectToWorldNormal(IN.normalOS);
                OUT.viewDirWS = GetWorldSpaceViewDir(posInputs.positionWS);
                OUT.shadowCoord = GetShadowCoord(posInputs);
                OUT.fogFactor = ComputeFogFactor(posInputs.positionCS.z);
                return OUT;
            }

            half4 frag(Varyings IN) : SV_Target
            {
                float3 N = normalize(IN.normalWS);
                float3 V = normalize(IN.viewDirWS);
                Light mainLight = GetMainLight(IN.shadowCoord);

                half4 tex = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, IN.uv) * _BaseColor;
                float ndotl = dot(N, mainLight.direction) * 0.5 + 0.5;
                float lit = smoothstep(_RampThreshold - _RampSmooth, _RampThreshold + _RampSmooth, ndotl * mainLight.shadowAttenuation);

                // Crisp anime 2-band shading + atmospheric rim light (Genshin Impact feel)
                half3 diffuse = lerp(_ShadowColor.rgb * tex.rgb, tex.rgb * mainLight.color, lit);
                float rim = pow(1.0 - saturate(dot(N, V)), _RimPower) * smoothstep(0.1, 0.7, ndotl);
                half3 finalCol = diffuse + _RimColor.rgb * rim + _EmissionColor.rgb;
                finalCol = MixFog(finalCol, IN.fogFactor);
                return half4(finalCol, tex.a);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
    }
    FallBack "Universal Render Pipeline/Lit"
}
