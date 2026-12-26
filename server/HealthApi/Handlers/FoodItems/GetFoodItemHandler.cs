using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodItems;

public class GetFoodItemHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        var foodItem = await db.FoodItems
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.Id == id && (f.UserId == userId || f.UserId == null), ct);

        return foodItem is null ? Results.NotFound() : Results.Ok(foodItem);
    }
}