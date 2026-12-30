using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WorkoutSets;

public static class GetPreviousSets
{
    public static async Task<IResult> Handle(Guid workoutId, Guid exerciseId, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var previousWorkoutId = await db.Workouts
            .Where(w => w.UserId == user.UserId
                && w.StartedAtUtc < db.Workouts.First(current => current.Id == workoutId && current.UserId == user.UserId).StartedAtUtc
                && w.Sets.Any(s => s.ExerciseId == exerciseId && !s.IsPlanned))
            .OrderByDescending(w => w.StartedAtUtc)
            .Select(w => (Guid?)w.Id)
            .FirstOrDefaultAsync(ct);

        var sets = await db.WorkoutSets
            .Where(s => s.WorkoutId == previousWorkoutId && s.ExerciseId == exerciseId && !s.IsPlanned)
            .OrderBy(s => s.Order)
            .Select(s => new { s.Reps, s.WeightKg, s.Type, s.ToFailure })
            .ToListAsync(ct);

        return Results.Ok(sets);
    }
}
