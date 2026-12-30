using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class AddFavoriteFood
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        if (!await db.Foods.Where(Food.VisibleTo(user.UserId)).AnyAsync(f => f.Id == id, ct))
            return Results.NotFound();

        if (!await db.FavoriteFoods.AnyAsync(f => f.UserId == user.UserId && f.FoodId == id, ct))
        {
            db.FavoriteFoods.Add(new FavoriteFood { UserId = user.UserId, FoodId = id });
            await db.SaveChangesAsync(ct);
        }

        return Results.NoContent();
    }
}
