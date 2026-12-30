using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class RemoveFavoriteFood
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        await db.FavoriteFoods
            .Where(f => f.UserId == user.UserId && f.FoodId == id)
            .ExecuteDeleteAsync(ct);

        return Results.NoContent();
    }
}
