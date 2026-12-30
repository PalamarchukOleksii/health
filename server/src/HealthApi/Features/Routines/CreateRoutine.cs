using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Routines;

public static class CreateRoutine
{
    public static async Task<IResult> Handle(RoutineRequest request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var exercises = request.ToExercises();
        var exerciseIds = exercises.Select(e => e.ExerciseId).ToList();

        if (await db.Exercises.Where(Exercise.VisibleTo(user.UserId)).CountAsync(e => exerciseIds.Contains(e.Id), ct) != exerciseIds.Count)
        {
            return Results.Problem("Unknown exercise.", statusCode: StatusCodes.Status400BadRequest);
        }

        var routine = new Routine { UserId = user.UserId, Name = request.Name.Trim(), Exercises = exercises };

        db.Routines.Add(routine);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { routine.Id });
    }
}
