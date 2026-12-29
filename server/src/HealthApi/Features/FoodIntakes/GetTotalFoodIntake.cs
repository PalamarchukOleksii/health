using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class GetTotalFoodIntake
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
