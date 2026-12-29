using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class GetFood
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var food = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .FirstOrDefaultAsync(f => f.Id == id, ct);

        return food is null ? Results.NotFound() : Results.Ok(food);
    }
}