using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodItems;

public class GetFoodItemsHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid userId, CancellationToken ct = default)
    {
        var foodItems = await db.FoodItems
            .AsNoTracking()
            .Where(f => f.UserId == userId || f.UserId == null)
            .ToListAsync(ct);

        return Results.Ok(foodItems);
    }
}