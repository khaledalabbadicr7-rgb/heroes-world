#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "BossAICharacter.generated.h"

class UNiagaraComponent;

UENUM(BlueprintType)
enum class EBossPhaseState : uint8
{
    Idle,
    Chase,
    TelegraphSlam,
    Slam,
    Charge,
    Dead
};

/**
 * زعيم مراحل بأسلوب Elden Ring / God of War:
 * مرحلتان قتاليتان، هالة غضب عند 50% صحة، ضربة أرضية بتحذير، واندفاع خاطف.
 */
UCLASS()
class HEROESWORLD_API ABossAICharacter : public ACharacter
{
    GENERATED_BODY()

public:
    ABossAICharacter();
    virtual void Tick(float DeltaSeconds) override;
    virtual float TakeDamage(float DamageAmount, struct FDamageEvent const& DamageEvent, AController* EventInstigator, AActor* DamageCauser) override;

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "VFX")
    UNiagaraComponent* RageAuraComponent;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss")
    FText BossNameAr;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss")
    float MaxHp = 2500.f;

    UPROPERTY(BlueprintReadOnly, Category = "Boss")
    float CurrentHp = 2500.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss")
    float BaseDamage = 40.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss")
    float SlamRadius = 620.f;

    UPROPERTY(BlueprintReadOnly, Category = "Boss")
    EBossPhaseState State = EBossPhaseState::Idle;

private:
    bool bPhaseTwoTriggered = false;
    float ActionCooldown = 2.8f;
};
