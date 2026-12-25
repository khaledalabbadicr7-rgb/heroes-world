#include "HeroCombatCharacter.h"
#include "Camera/CameraComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "NiagaraComponent.h"
#include "NiagaraFunctionLibrary.h"
#include "Kismet/GameplayStatics.h"
#include "Kismet/KismetSystemLibrary.h"
#include "TimerManager.h"

AHeroCombatCharacter::AHeroCombatCharacter()
{
    PrimaryActorTick.bCanEverTick = true;

    CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
    CameraBoom->SetupAttachment(RootComponent);
    CameraBoom->TargetArmLength = 420.f;
    CameraBoom->bUsePawnControlRotation = true;
    CameraBoom->bEnableCameraLag = true;
    CameraBoom->CameraLagSpeed = 9.f;

    FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
    FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
    FollowCamera->bUsePawnControlRotation = false;

    SwordAuraComponent = CreateDefaultSubobject<UNiagaraComponent>(TEXT("SwordAuraComponent"));
    SwordAuraComponent->SetupAttachment(GetMesh(), SwordTipSocketName);
    SwordAuraComponent->bAutoActivate = false;

    GetCharacterMovement()->bOrientRotationToMovement = true;
    GetCharacterMovement()->RotationRate = FRotator(0.f, 640.f, 0.f);
    bUseControllerRotationYaw = false;
}

void AHeroCombatCharacter::BeginPlay()
{
    Super::BeginPlay();
    CurrentHp = MaxHp;
}

void AHeroCombatCharacter::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);

    if (ComboResetTimer > 0.f)
    {
        ComboResetTimer -= DeltaSeconds;
        if (ComboResetTimer <= 0.f) ComboIndex = 0;
    }

    if (bIsChargingHeavy)
    {
        HeavyChargeTime = FMath::Min(1.0f, HeavyChargeTime + DeltaSeconds);
        if (SwordAuraComponent)
        {
            SwordAuraComponent->SetVariableFloat(TEXT("User.AuraIntensity"), 0.8f + HeavyChargeTime * 1.6f);
        }
    }

    if (LockedTarget && IsValid(LockedTarget) && Controller)
    {
        const FVector ToTarget = LockedTarget->GetActorLocation() - GetActorLocation();
        const FRotator LookRot = ToTarget.Rotation();
        Controller->SetControlRotation(FMath::RInterpTo(Controller->GetControlRotation(), FRotator(-12.f, LookRot.Yaw, 0.f), DeltaSeconds, 7.f));
    }
}

void AHeroCombatCharacter::TriggerLightComboAttack()
{
    if (bIsDodging || LightComboMontages.Num() == 0) return;

    if (SwordAuraComponent) SwordAuraComponent->Activate(true);

    const int32 Step = ComboIndex % LightComboMontages.Num();
    if (UAnimMontage* Montage = LightComboMontages[Step]) PlayAnimMontage(Montage);

    const bool bFinisher = (Step == LightComboMontages.Num() - 1);
    PerformWeaponHitSweep(bFinisher ? 1.45f : 1.0f, bFinisher);

    ComboIndex = (ComboIndex + 1) % LightComboMontages.Num();
    ComboResetTimer = 1.15f;
}

void AHeroCombatCharacter::StartHeavySwordRaise()
{
    if (bIsDodging) return;
    bIsChargingHeavy = true;
    HeavyChargeTime = 0.f;
    if (HeavyRaiseMontage) PlayAnimMontage(HeavyRaiseMontage);
    if (SwordAuraComponent) SwordAuraComponent->Activate(true);
}

void AHeroCombatCharacter::ReleaseHeavySwordSlam()
{
    if (!bIsChargingHeavy) return;
    bIsChargingHeavy = false;
    if (HeavySlamMontage) PlayAnimMontage(HeavySlamMontage);

    const float DamageMul = FMath::Lerp(1.65f, 2.85f, HeavyChargeTime);
    PerformWeaponHitSweep(DamageMul, true);
    HeavyChargeTime = 0.f;
}

void AHeroCombatCharacter::TriggerDodgeRoll()
{
    if (bIsDodging) return;
    bIsDodging = true;
    bIsInvulnerable = true;
    bIsChargingHeavy = false;

    if (DodgeMontage) PlayAnimMontage(DodgeMontage);
    LaunchCharacter(GetActorForwardVector() * 980.f, true, false);
    GetWorldTimerManager().SetTimer(DodgeTimerHandle, this, &AHeroCombatCharacter::EndDodge, 0.34f, false);
}

void AHeroCombatCharacter::EndDodge()
{
    bIsDodging = false;
    bIsInvulnerable = false;
}

void AHeroCombatCharacter::ToggleLockOn()
{
    LockedTarget = (LockedTarget != nullptr) ? nullptr : FindNearestEnemy(LockOnRadius);
}

void AHeroCombatCharacter::FireLightningArcToTarget(AActor* TargetActor, FLinearColor BoltColor)
{
    if (!LightningArcSystem || !TargetActor) return;
    const FVector StartPos = GetMesh()->GetSocketLocation(SwordTipSocketName);
    const FVector EndPos = TargetActor->GetActorLocation() + FVector(0.f, 0.f, 80.f);

    if (UNiagaraComponent* Beam = UNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), LightningArcSystem, StartPos))
    {
        Beam->SetVariableVec3(TEXT("User.BeamStart"), StartPos);
        Beam->SetVariableVec3(TEXT("User.BeamEnd"), EndPos);
        Beam->SetVariableLinearColor(TEXT("User.BoltColor"), BoltColor);
    }
}

void AHeroCombatCharacter::PerformWeaponHitSweep(float DamageMultiplier, bool bFireLightning)
{
    const FVector Origin = GetActorLocation() + GetActorForwardVector() * 150.f;
    TArray<AActor*> Ignored; Ignored.Add(this);
    TArray<FHitResult> Hits;

    const bool bHit = UKismetSystemLibrary::SphereTraceMulti(
        GetWorld(), Origin, Origin + FVector(0.f, 0.f, 10.f), MeleeTraceRadius,
        UEngineTypes::ConvertToTraceType(ECC_Pawn), false, Ignored, EDrawDebugTrace::None, Hits, true
    );

    if (!bHit) return;

    TSet<AActor*> UniqueTargets;
    for (const FHitResult& Hit : Hits)
    {
        AActor* Target = Hit.GetActor();
        if (!Target || UniqueTargets.Contains(Target)) continue;
        UniqueTargets.Add(Target);

        UGameplayStatics::ApplyDamage(Target, BaseAttackDamage * DamageMultiplier, GetController(), this, nullptr);
        if (bFireLightning && UniqueTargets.Num() <= 3)
        {
            FireLightningArcToTarget(Target, FLinearColor(0.22f, 0.86f, 1.f, 1.f));
        }
    }

    if (UniqueTargets.Num() > 0) ApplyHitstop(DamageMultiplier > 1.4f ? 0.065f : 0.04f);
}

void AHeroCombatCharacter::ApplyHitstop(float DurationSeconds)
{
    CustomTimeDilation = 0.08f;
    GetWorldTimerManager().SetTimer(HitstopTimerHandle, this, &AHeroCombatCharacter::ResetTimeDilation, DurationSeconds, false);
}

void AHeroCombatCharacter::ResetTimeDilation()
{
    CustomTimeDilation = 1.f;
}

void AHeroCombatCharacter::ReceiveEnemyDamage(float RawDamage)
{
    if (bIsInvulnerable || CurrentHp <= 0.f) return;
    CurrentHp = FMath::Max(0.f, CurrentHp - RawDamage);
}

AActor* AHeroCombatCharacter::FindNearestEnemy(float Radius) const
{
    TArray<AActor*> Enemies;
    UGameplayStatics::GetAllActorsWithTag(GetWorld(), TEXT("Enemy"), Enemies);
    AActor* Best = nullptr;
    float BestDistSq = Radius * Radius;
    for (AActor* E : Enemies)
    {
        const float D = FVector::DistSquared(GetActorLocation(), E->GetActorLocation());
        if (D < BestDistSq) { BestDistSq = D; Best = E; }
    }
    return Best;
}
