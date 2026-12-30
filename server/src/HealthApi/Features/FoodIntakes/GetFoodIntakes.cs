using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class GetFoodIntakes
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        MealType? mealType,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.FoodIntakes
            .AsNoTracking()
            .Include(f => f.Food)
            .Where(FoodIntake.RecordedOn(date, timeZone))
            .Where(f => f.UserId == user.UserId
                && (!mealType.HasValue || f.MealType == mealType.Value))
            .OrderByDescending(f => f.RecordedAtUtc)
            .ToListAsync(ct);

        var favorites = await db.FavoriteFoods
            .Where(f => f.UserId == user.UserId)
            .Select(f => f.FoodId)
            .ToHashSetAsync(ct);

        return Results.Ok(entries.Select(f => new
        {
            f.Id,
            f.FoodId,
            f.FoodName,
            f.QuantityGrams,
            f.MealType,
            f.Calories,
            f.ProteinGrams,
            f.CarbohydratesGrams,
            f.FatGrams,
            f.RecordedAtUtc,
            IsFavorite = f.FoodId.HasValue && favorites.Contains(f.FoodId.Value)
        }));
    }
}
