#include "BossAICharacter.h"
#include "HeroCombatCharacter.h"
#include "NiagaraComponent.h"
#include "Kismet/GameplayStatics.h"
#include "GameFramework/CharacterMovementComponent.h"

ABossAICharacter::ABossAICharacter()
{
    PrimaryActorTick.bCanEverTick = true;
    Tags.Add(TEXT("Enemy"));
    Tags.Add(TEXT("Boss"));

    RageAuraComponent = CreateDefaultSubobject<UNiagaraComponent>(TEXT("RageAuraComponent"));
    RageAuraComponent->SetupAttachment(RootComponent);
    RageAuraComponent->bAutoActivate = false;

    CurrentHp = MaxHp;
}

void ABossAICharacter::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    if (State == EBossPhaseState::Dead) return;

    APawn* PlayerPawn = UGameplayStatics::GetPlayerPawn(GetWorld(), 0);
    if (!PlayerPawn) return;

    const float Dist = FVector::Dist(GetActorLocation(), PlayerPawn->GetActorLocation());
    if (State == EBossPhaseState::Idle && Dist < 2400.f) State = EBossPhaseState::Chase;

    if (State == EBossPhaseState::Chase)
    {
        const FVector Dir = (PlayerPawn->GetActorLocation() - GetActorLocation()).GetSafeNormal2D();
        AddMovementInput(Dir, 1.f);

        ActionCooldown -= DeltaSeconds;
        if (ActionCooldown <= 0.f && Dist < SlamRadius * 1.15f)
        {
            if (AHeroCombatCharacter* Hero = Cast<AHeroCombatCharacter>(PlayerPawn))
            {
                Hero->ReceiveEnemyDamage(BaseDamage * (bPhaseTwoTriggered ? 1.35f : 1.0f));
            }
            ActionCooldown = bPhaseTwoTriggered ? 2.0f : 3.0f;
        }
    }
}

float ABossAICharacter::TakeDamage(float DamageAmount, FDamageEvent const& DamageEvent, AController* EventInstigator, AActor* DamageCauser)
{
    if (State == EBossPhaseState::Dead) return 0.f;
    CurrentHp = FMath::Max(0.f, CurrentHp - DamageAmount);

    if (!bPhaseTwoTriggered && CurrentHp <= MaxHp * 0.5f)
    {
        bPhaseTwoTriggered = true;
        GetCharacterMovement()->MaxWalkSpeed *= 1.25f;
        if (RageAuraComponent) RageAuraComponent->Activate(true);
    }
    if (CurrentHp <= 0.f)
    {
        State = EBossPhaseState::Dead;
        SetActorEnableCollision(false);
    }
    return DamageAmount;
}
