using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Exercises;

public static class CreateExercise
{
    public record Request([Required] string Name, [Required] string Muscle, [Required] string Equipment);

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var normalizedName = request.Name.Trim();

        var exists = await db.Exercises
            .Where(Exercise.VisibleTo(user.UserId))
            .AnyAsync(e => e.Name == normalizedName, ct);

        if (exists)
        {
            return Results.Problem("Exercise already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        var exercise = new Exercise { UserId = user.UserId, Name = normalizedName, Muscle = request.Muscle, Equipment = request.Equipment };

        db.Exercises.Add(exercise);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { exercise.Id, exercise.Name, exercise.Muscle, exercise.Equipment });
    }
}
