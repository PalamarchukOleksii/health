using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class GetWorkout
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var workout = await db.Workouts
            .AsNoTracking()
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .Select(w => new
            {
                w.Id,
                w.StartedAtUtc,
                w.FinishedAtUtc,
                Sets = w.Sets
                    .OrderBy(s => s.Order)
                    .Select(s => new { s.Id, s.ExerciseId, ExerciseName = s.Exercise.Name, s.Order, s.Reps, s.WeightKg, s.Type, s.ToFailure, s.IsPlanned })
                    .ToList()
            })
            .FirstOrDefaultAsync(ct);

        return workout is null ? Results.NotFound() : Results.Ok(workout);
    }
}
