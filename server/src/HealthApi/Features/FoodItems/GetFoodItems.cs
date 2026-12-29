using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodItems;

public static class GetFoodItems
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var foodItems = await db.FoodItems
            .AsNoTracking()
            .Where(FoodItem.VisibleTo(user.UserId))
            .ToListAsync(ct);

        return Results.Ok(foodItems);
    }
}