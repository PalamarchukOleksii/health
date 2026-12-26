using HealthApi.Enums;

namespace HealthApi.Models;

public class FoodIntake
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid FoodItemId { get; set; }
    public int QuantityGrams { get; set; }
    public MealType MealType { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }
    public decimal Calories => FoodItem.Calories * QuantityGrams;

    public virtual User User { get; set; } = null!;
    public virtual FoodItem FoodItem { get; set; } = null!;
}