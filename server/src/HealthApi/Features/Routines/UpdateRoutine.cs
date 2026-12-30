using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Routines;

public static class UpdateRoutine
{
    public static async Task<IResult> Handle(Guid id, RoutineRequest request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var exercises = request.ToExercises();
        var exerciseIds = exercises.Select(e => e.ExerciseId).ToList();

        if (await db.Exercises.Where(Exercise.VisibleTo(user.UserId)).CountAsync(e => exerciseIds.Contains(e.Id), ct) != exerciseIds.Count)
        {
            return Results.Problem("Unknown exercise.", statusCode: StatusCodes.Status400BadRequest);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        var updated = await db.Routines
            .Where(r => r.Id == id && r.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(r => r.Name, request.Name.Trim()), ct);

        if (updated == 0)
        {
            return Results.NotFound();
        }

        await db.RoutineExercises.Where(e => e.RoutineId == id).ExecuteDeleteAsync(ct);
        exercises.ForEach(e => e.RoutineId = id);
        db.RoutineExercises.AddRange(exercises);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Results.Ok();
    }
}
