using HealthApi.Data;
using HealthApi.Enums;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public class GetFoodIntakesHandler(AppDbContext db)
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
            .AsNoTracking()
            .Where(f => f.UserId == userId
                && f.RecordedAtUtc >= startUtc
                && f.RecordedAtUtc < endUtc
                && (!mealType.HasValue || f.MealType == mealType.Value))
            .OrderByDescending(f => f.RecordedAtUtc)
            .Select(f => new
            {
                f.Id,
                f.FoodItemId,
                FoodItemName = f.FoodItem.Name,
                f.QuantityGrams,
                f.MealType,
                Calories = f.QuantityGrams * f.FoodItem.Calories,
                f.RecordedAtUtc
            })
            .ToListAsync(ct);

        return Results.Ok(entries);
    }
}
