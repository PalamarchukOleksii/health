using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Goals;

public static class GetGoals
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var goals = await db.Goals
            .Where(g => g.UserId == user.UserId)
            .OrderBy(g => g.StartDate)
            .Select(g => new { g.StartDate, g.WaterMl, g.ProteinGrams, g.CarbohydratesGrams, g.FatGrams, g.WeightKg })
            .ToListAsync(ct);

        return Results.Ok(goals);
    }
}
