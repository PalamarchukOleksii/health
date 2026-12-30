using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class GetMuscleSets
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        [Range(1, 366)] int days,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var (startUtc, endUtc) = timeZone.Days(date, days);

        var muscles = await db.WorkoutSets
            .Where(s => s.Workout.UserId == user.UserId && s.Workout.StartedAtUtc >= startUtc && s.Workout.StartedAtUtc < endUtc)
            .Where(s => !s.IsPlanned && s.Type != SetType.WarmUp)
            .GroupBy(s => s.Exercise.Muscle)
            .Select(muscle => new { Muscle = muscle.Key, Sets = muscle.Count() })
            .OrderByDescending(m => m.Sets)
            .ThenBy(m => m.Muscle)
            .ToListAsync(ct);

        return Results.Ok(muscles);
    }
}
