using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Exercises;

public static class GetExercises
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var exercises = await db.Exercises
            .AsNoTracking()
            .Where(Exercise.VisibleTo(user.UserId))
            .OrderBy(e => e.Name)
            .Select(e => new { e.Id, e.UserId, e.Name, e.Muscle, e.Equipment })
            .ToListAsync(ct);

        return Results.Ok(exercises);
    }
}
