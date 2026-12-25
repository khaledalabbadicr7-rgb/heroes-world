#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "HeroDataTypes.generated.h"

UENUM(BlueprintType)
enum class EHeroGender : uint8
{
    Female UMETA(DisplayName = "بطلة"),
    Male   UMETA(DisplayName = "بطل")
};

UENUM(BlueprintType)
enum class EOutfitStyle : uint8
{
    Rural    UMETA(DisplayName = "ريفي"),
    Urban    UMETA(DisplayName = "متمدن"),
    Villager UMETA(DisplayName = "قروي")
};

USTRUCT(BlueprintType)
struct FHeroRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FName HeroId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FText DisplayNameAr;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    EHeroGender Gender = EHeroGender::Male;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    int32 BaseHp = 140;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    int32 BaseAtk = 28;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float MoveSpeed = 620.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FLinearColor SignatureAuraColor = FLinearColor(0.2f, 0.85f, 1.f, 1.f);

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TSoftObjectPtr<USkeletalMesh> RuralMesh;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TSoftObjectPtr<USkeletalMesh> UrbanMesh;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TSoftObjectPtr<USkeletalMesh> VillagerMesh;
};

USTRUCT(BlueprintType)
struct FWeaponRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FName WeaponId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FText DisplayNameAr;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    int32 Price = 120;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    int32 BonusDamage = 26;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    float AttackRange = 320.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    bool bEmitsLightning = true;

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FLinearColor AuraColor = FLinearColor(0.25f, 0.85f, 1.f, 1.f);

    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TSoftObjectPtr<UStaticMesh> WeaponMesh;
};
