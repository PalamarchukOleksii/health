using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class GetWorkouts
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var workouts = await db.Workouts
            .AsNoTracking()
            .Where(w => w.UserId == user.UserId)
            .OrderByDescending(w => w.StartedAtUtc)
            .Select(w => new { w.Id, w.StartedAtUtc, w.FinishedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(workouts);
    }
}
