using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public class GetFoodIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        Guid id,
        Guid userId,
        CancellationToken ct = default)
    {
        var entry = await db.FoodIntakes
            .AsNoTracking()
            .Where(f => f.Id == id && f.UserId == userId)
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
            .FirstOrDefaultAsync(ct);

        return entry is null
            ? Results.NotFound()
            : Results.Ok(entry);
    }
}
