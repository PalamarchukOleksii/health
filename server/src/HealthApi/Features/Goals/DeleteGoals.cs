using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Goals;

public static class DeleteGoals
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        await db.DailyGoals
            .Where(g => g.UserId == user.UserId)
            .ExecuteDeleteAsync(ct);

        return Results.NoContent();
    }
}
