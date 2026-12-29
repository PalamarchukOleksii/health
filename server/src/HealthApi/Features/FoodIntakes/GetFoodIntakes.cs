using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class GetFoodIntakes
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        MealType? mealType,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);

        var entries = await db.FoodIntakes
            .AsNoTracking()
            .Include(f => f.FoodItem)
            .Where(FoodIntake.RecordedOn(targetDate))
            .Where(f => f.UserId == user.UserId
                && (!mealType.HasValue || f.MealType == mealType.Value))
            .OrderByDescending(f => f.RecordedAtUtc)
            .ToListAsync(ct);

        return Results.Ok(entries.Select(f => new
        {
            f.Id,
            f.FoodItemId,
            FoodItemName = f.FoodItem.Name,
            f.QuantityGrams,
            f.MealType,
            f.Calories,
            f.RecordedAtUtc
        }));
    }
}
