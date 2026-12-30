using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Routines;

public static class GetRoutines
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var routines = await db.Routines
            .AsNoTracking()
            .Where(r => r.UserId == user.UserId)
            .OrderBy(r => r.Name)
            .Select(r => new
            {
                r.Id,
                r.Name,
                Exercises = r.Exercises
                    .OrderBy(e => e.Order)
                    .Select(e => new
                    {
                        e.ExerciseId,
                        ExerciseName = e.Exercise.Name,
                        Sets = e.Sets
                            .OrderBy(s => s.Order)
                            .Select(s => new { s.Reps, s.WeightKg, s.Type, s.ToFailure })
                            .ToList()
                    })
                    .ToList()
            })
            .ToListAsync(ct);

        return Results.Ok(routines);
    }
}
