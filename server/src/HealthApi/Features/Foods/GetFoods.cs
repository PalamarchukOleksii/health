using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class GetFoods
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var foods = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .ToListAsync(ct);

        return Results.Ok(foods);
    }
}