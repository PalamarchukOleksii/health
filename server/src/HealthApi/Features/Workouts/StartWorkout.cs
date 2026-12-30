using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class StartWorkout
{
    public static async Task<IResult> Handle(Guid? routineId, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var workout = new Workout { UserId = user.UserId, StartedAtUtc = DateTimeOffset.UtcNow };

        if (routineId is not null)
        {
            if (!await db.Routines.AnyAsync(r => r.Id == routineId && r.UserId == user.UserId, ct))
            {
                return Results.Problem("Unknown routine.", statusCode: StatusCodes.Status400BadRequest);
            }

            var planned = await db.RoutineSets
                .AsNoTracking()
                .Where(s => s.RoutineId == routineId)
                .OrderBy(s => s.RoutineExercise.Order)
                .ThenBy(s => s.Order)
                .ToListAsync(ct);

            workout.Sets = planned.Select((set, index) => new WorkoutSet
            {
                ExerciseId = set.ExerciseId,
                Order = index + 1,
                IsPlanned = true,
                Reps = set.Reps,
                WeightKg = set.WeightKg,
                Type = set.Type,
                ToFailure = set.ToFailure
            }).ToList();
        }

        db.Workouts.Add(workout);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { workout.Id, workout.StartedAtUtc, workout.FinishedAtUtc });
    }
}
