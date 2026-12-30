using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class FinishWorkout
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var updated = await db.Workouts
            .Where(w => w.Id == id && w.UserId == user.UserId && w.FinishedAtUtc == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.FinishedAtUtc, DateTimeOffset.UtcNow), ct);

        if (updated == 0)
        {
            return Results.NotFound();
        }

        await db.WorkoutSets
            .Where(s => s.WorkoutId == id && s.IsPlanned)
            .ExecuteDeleteAsync(ct);

        return Results.Ok();
    }
}
