#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "HeroCombatCharacter.generated.h"

class USpringArmComponent;
class UCameraComponent;
class UAnimMontage;
class UNiagaraSystem;
class UNiagaraComponent;

/**
 * بطل أكشن RPG في Unreal Engine 5 بأسلوب Elden Ring / God of War / Genshin Impact:
 * - كومبو 3 ضربات سريعة + ضربة رفع السيف الثقيلة (Heavy Sword Raise & Slam)
 * - هالة متصلة بالسيف عبر Niagara + شرارات برق متشعبة تنطلق من طرف السيف للعدو
 * - تفادي بلحظة مناعة (Dodge I-Frames) + تجميد لحظي (Hitstop) + تثبيت الكاميرا (Lock-On)
 */
UCLASS()
class HEROESWORLD_API AHeroCombatCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    AHeroCombatCharacter();

    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void TriggerLightComboAttack();

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void StartHeavySwordRaise();

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void ReleaseHeavySwordSlam();

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void TriggerDodgeRoll();

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void ToggleLockOn();

    UFUNCTION(BlueprintCallable, Category = "VFX")
    void FireLightningArcToTarget(AActor* TargetActor, FLinearColor BoltColor);

    UFUNCTION(BlueprintCallable, Category = "Combat")
    void ReceiveEnemyDamage(float RawDamage);

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
    USpringArmComponent* CameraBoom;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Camera")
    UCameraComponent* FollowCamera;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VFX")
    UNiagaraComponent* SwordAuraComponent;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "VFX")
    UNiagaraSystem* LightningArcSystem;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat|Montages")
    TArray<UAnimMontage*> LightComboMontages;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat|Montages")
    UAnimMontage* HeavyRaiseMontage;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat|Montages")
    UAnimMontage* HeavySlamMontage;

    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat|Montages")
    UAnimMontage* DodgeMontage;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Stats")
    FName SwordTipSocketName = TEXT("SwordTipSocket");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Stats")
    float MaxHp = 150.f;

    UPROPERTY(BlueprintReadOnly, Category = "Combat|Stats")
    float CurrentHp = 150.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Stats")
    float BaseAttackDamage = 48.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Stats")
    float MeleeTraceRadius = 260.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Stats")
    float LockOnRadius = 1800.f;

private:
    int32 ComboIndex = 0;
    float ComboResetTimer = 0.f;
    float HeavyChargeTime = 0.f;
    bool bIsChargingHeavy = false;
    bool bIsDodging = false;
    bool bIsInvulnerable = false;

    UPROPERTY()
    AActor* LockedTarget = nullptr;

    FTimerHandle HitstopTimerHandle;
    FTimerHandle DodgeTimerHandle;

    void PerformWeaponHitSweep(float DamageMultiplier, bool bFireLightning);
    void ApplyHitstop(float DurationSeconds);
    void ResetTimeDilation();
    void EndDodge();
    AActor* FindNearestEnemy(float Radius) const;
};
