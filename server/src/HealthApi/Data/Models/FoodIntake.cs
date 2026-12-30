using System.Linq.Expressions;
using HealthApi.Common;

namespace HealthApi.Data.Models;

public class FoodIntake
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid? FoodId { get; set; }
    public int QuantityGrams { get; set; }
    public MealType MealType { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    // A quick entry has no food, only the nutrients of the whole meal.
    public string? QuickName { get; set; }
    public decimal QuickProteinGrams { get; set; }
    public decimal QuickCarbohydratesGrams { get; set; }
    public decimal QuickFatGrams { get; set; }

    public string? FoodName => Food?.Name ?? QuickName;
    public decimal Calories => Food?.CaloriesPerGram * QuantityGrams ?? Food.CaloriesFrom(QuickProteinGrams, QuickCarbohydratesGrams, QuickFatGrams);
    public decimal ProteinGrams => Food?.ProteinGramsPerGram * QuantityGrams ?? QuickProteinGrams;
    public decimal CarbohydratesGrams => Food?.CarbohydratesGramsPerGram * QuantityGrams ?? QuickCarbohydratesGrams;
    public decimal FatGrams => Food?.FatGramsPerGram * QuantityGrams ?? QuickFatGrams;

    public virtual User User { get; set; } = null!;
    public virtual Food? Food { get; set; }

    public static Expression<Func<FoodIntake, bool>> RecordedOn(DateOnly? date, UserTimeZone timeZone, int days = 1)
    {
        var (startUtc, endUtc) = timeZone.Days(date, days);
        return f => f.RecordedAtUtc >= startUtc && f.RecordedAtUtc < endUtc;
    }
}