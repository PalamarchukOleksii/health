using HealthApi.Data;
using HealthApi.Enums;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public class GetTotalFoodIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        DateOnly? date,
        MealType? mealType,
        Guid userId,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var startUtc = new DateTimeOffset(targetDate.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var endUtc = startUtc.AddDays(1);

        var entries = await db.FoodIntakes
            .Where(f => f.UserId == userId
                && f.RecordedAtUtc >= startUtc
                && f.RecordedAtUtc < endUtc
                && (!mealType.HasValue || f.MealType == mealType.Value))
            .Select(f => new
            {
                Calories = f.QuantityGrams * f.FoodItem.Calories,
                ProteinGrams = f.QuantityGrams * f.FoodItem.ProteinGramsPerGram,
                CarbohydratesGrams = f.QuantityGrams * f.FoodItem.CarbohydratesGramsPerGram,
                FatGrams = f.QuantityGrams * f.FoodItem.FatGramsPerGram
            })
            .ToListAsync(ct);

        return Results.Ok(new
        {
            Calories = entries.Sum(e => e.Calories),
            ProteinGrams = entries.Sum(e => e.ProteinGrams),
            CarbohydratesGrams = entries.Sum(e => e.CarbohydratesGrams),
            FatGrams = entries.Sum(e => e.FatGrams)
        });
    }
}
