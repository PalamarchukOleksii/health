using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Exercises;

public static class GetExerciseProgress
{
    public static async Task<IResult> Handle(Guid? exerciseId, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var sets = await db.WorkoutSets
            .Where(s => s.Workout.UserId == user.UserId && !s.IsPlanned && s.Type != SetType.WarmUp)
            .Where(s => exerciseId == null || s.ExerciseId == exerciseId)
            .Select(s => new { s.ExerciseId, ExerciseName = s.Exercise.Name, s.Workout.StartedAtUtc, s.WeightKg, s.Reps })
            .ToListAsync(ct);

        return Results.Ok(sets
            .GroupBy(s => new { s.ExerciseId, s.ExerciseName })
            .OrderBy(exercise => exercise.Key.ExerciseName)
            .Select(exercise => new
            {
                exercise.Key.ExerciseId,
                exercise.Key.ExerciseName,
                Workouts = exercise
                    .GroupBy(s => s.StartedAtUtc)
                    .OrderBy(workout => workout.Key)
                    .Select(workout =>
                    {
                        var best = workout.OrderByDescending(s => s.WeightKg).ThenByDescending(s => s.Reps).First();
                        return new
                        {
                            StartedAtUtc = workout.Key,
                            best.WeightKg,
                            best.Reps,
                            OneRepMaxKg = workout.Max(s => OneRepMax(s.WeightKg, s.Reps))
                        };
                    })
            }));
    }

    // The Epley formula.
    private static decimal OneRepMax(decimal weightKg, int reps) =>
        reps == 1 ? weightKg : decimal.Round(weightKg * (1 + reps / 30m), 1);
}
