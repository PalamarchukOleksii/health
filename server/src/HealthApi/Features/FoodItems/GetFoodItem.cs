using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodItems;

public static class GetFoodItem
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var foodItem = await db.FoodItems
            .AsNoTracking()
            .Where(FoodItem.VisibleTo(user.UserId))
            .FirstOrDefaultAsync(f => f.Id == id, ct);

        return foodItem is null ? Results.NotFound() : Results.Ok(foodItem);
    }
}