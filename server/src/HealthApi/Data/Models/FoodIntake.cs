using System.Linq.Expressions;

namespace HealthApi.Data.Models;

public class FoodIntake
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid FoodItemId { get; set; }
    public int QuantityGrams { get; set; }
    public MealType MealType { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public decimal Calories => FoodItem.Calories * QuantityGrams;
    public decimal ProteinGrams => FoodItem.ProteinGramsPerGram * QuantityGrams;
    public decimal CarbohydratesGrams => FoodItem.CarbohydratesGramsPerGram * QuantityGrams;
    public decimal FatGrams => FoodItem.FatGramsPerGram * QuantityGrams;

    public virtual User User { get; set; } = null!;
    public virtual FoodItem FoodItem { get; set; } = null!;

    public static Expression<Func<FoodIntake, bool>> RecordedOn(DateOnly date)
    {
        var startUtc = new DateTimeOffset(date.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var endUtc = startUtc.AddDays(1);
        return f => f.RecordedAtUtc >= startUtc && f.RecordedAtUtc < endUtc;
    }
}