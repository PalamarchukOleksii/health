using System.Linq.Expressions;
using HealthApi.Common;

namespace HealthApi.Data.Models;

public class FoodIntake
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid FoodId { get; set; }
    public int QuantityGrams { get; set; }
    public MealType MealType { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public decimal Calories => Food.CaloriesPerGram * QuantityGrams;
    public decimal ProteinGrams => Food.ProteinGramsPerGram * QuantityGrams;
    public decimal CarbohydratesGrams => Food.CarbohydratesGramsPerGram * QuantityGrams;
    public decimal FatGrams => Food.FatGramsPerGram * QuantityGrams;

    public virtual User User { get; set; } = null!;
    public virtual Food Food { get; set; } = null!;

    public static Expression<Func<FoodIntake, bool>> RecordedOn(DateOnly? date, UserTimeZone timeZone, int days = 1)
    {
        var (startUtc, endUtc) = timeZone.Days(date, days);
        return f => f.RecordedAtUtc >= startUtc && f.RecordedAtUtc < endUtc;
    }
}