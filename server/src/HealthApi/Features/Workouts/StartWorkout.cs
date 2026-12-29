using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;

namespace HealthApi.Features.Workouts;

public static class StartWorkout
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var workout = new Workout { UserId = user.UserId, StartedAtUtc = DateTimeOffset.UtcNow };

        db.Workouts.Add(workout);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { workout.Id, workout.StartedAtUtc, workout.FinishedAtUtc });
    }
}
