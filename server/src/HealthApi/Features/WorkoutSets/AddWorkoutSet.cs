using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WorkoutSets;

public static class AddWorkoutSet
{
    public record Request(
        Guid ExerciseId,
        [Range(1, int.MaxValue, ErrorMessage = "Reps must be greater than zero.")] int Reps,
        [Range(0.0, 10000.0)] decimal WeightKg,
        [EnumDataType(typeof(SetType), ErrorMessage = "Unknown set type.")] SetType Type,
        bool ToFailure,
        bool IsPlanned);

    public static async Task<IResult> Handle(Guid workoutId, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        if (!await db.Workouts.AnyAsync(w => w.Id == workoutId && w.UserId == user.UserId, ct))
        {
            return Results.NotFound();
        }

        if (!await db.Exercises.Where(Exercise.VisibleTo(user.UserId)).AnyAsync(e => e.Id == request.ExerciseId, ct))
        {
            return Results.Problem("Unknown exercise.", statusCode: StatusCodes.Status400BadRequest);
        }

        var lastOrder = await db.WorkoutSets
            .Where(s => s.WorkoutId == workoutId)
            .MaxAsync(s => (int?)s.Order, ct) ?? 0;

        var set = new WorkoutSet
        {
            WorkoutId = workoutId,
            ExerciseId = request.ExerciseId,
            Order = lastOrder + 1,
            Reps = request.Reps,
            WeightKg = request.WeightKg,
            Type = request.Type,
            ToFailure = request.ToFailure,
            IsPlanned = request.IsPlanned
        };

        db.WorkoutSets.Add(set);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { set.Id, set.ExerciseId, set.Order, set.Reps, set.WeightKg, set.Type, set.ToFailure, set.IsPlanned });
    }
}
