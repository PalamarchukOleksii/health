using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Goals;

public static class GetGoals
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var goals = await db.DailyGoals
            .Where(g => g.UserId == user.UserId)
            .Select(g => new { g.WaterMl, g.ProteinGrams, g.CarbohydratesGrams, g.FatGrams })
            .FirstOrDefaultAsync(ct);

        return goals is null ? Results.NoContent() : Results.Ok(goals);
    }
}
