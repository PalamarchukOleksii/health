using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WorkoutSets;

public static class UpdateWorkoutSet
{
    public record Request(
        [Range(1, int.MaxValue, ErrorMessage = "Reps must be greater than zero.")] int Reps,
        [Range(0.0, 10000.0)] decimal WeightKg,
        [EnumDataType(typeof(SetType), ErrorMessage = "Unknown set type.")] SetType Type,
        bool ToFailure,
        bool IsPlanned);

    public static async Task<IResult> Handle(Guid workoutId, Guid id, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var updated = await db.WorkoutSets
            .Where(s => s.Id == id && s.WorkoutId == workoutId && s.Workout.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(s => s.Reps, request.Reps)
                .SetProperty(s => s.WeightKg, request.WeightKg)
                .SetProperty(s => s.Type, request.Type)
                .SetProperty(s => s.ToFailure, request.ToFailure)
                .SetProperty(s => s.IsPlanned, request.IsPlanned), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}
