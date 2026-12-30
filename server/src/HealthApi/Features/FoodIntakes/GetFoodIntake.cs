using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class GetFoodIntake
{
    public static async Task<IResult> Handle(
        Guid id,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entry = await db.FoodIntakes
            .AsNoTracking()
            .Include(f => f.Food)
            .FirstOrDefaultAsync(f => f.Id == id && f.UserId == user.UserId, ct);

        return entry is null
            ? Results.NotFound()
            : Results.Ok(new
            {
                entry.Id,
                entry.FoodId,
                entry.FoodName,
                entry.QuantityGrams,
                entry.MealType,
                entry.Calories,
                entry.ProteinGrams,
                entry.CarbohydratesGrams,
                entry.FatGrams,
                entry.RecordedAtUtc
            });
    }
}
