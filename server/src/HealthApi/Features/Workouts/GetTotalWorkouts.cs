using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Workouts;

public static class GetTotalWorkouts
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        [Range(1, 366)] int? days,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var (startUtc, endUtc) = timeZone.Days(date, days ?? 1);

        var workouts = await db.Workouts
            .Where(w => w.UserId == user.UserId && w.StartedAtUtc >= startUtc && w.StartedAtUtc < endUtc)
            .Select(w => new
            {
                w.StartedAtUtc,
                w.FinishedAtUtc,
                Sets = w.Sets.Count(s => !s.IsPlanned),
                Reps = w.Sets.Where(s => !s.IsPlanned).Sum(s => s.Reps),
                WeightKg = w.Sets.Where(s => !s.IsPlanned).Sum(s => s.Reps * s.WeightKg)
            })
            .ToListAsync(ct);

        return Results.Ok(new
        {
            Workouts = workouts.Count,
            Minutes = (int)workouts.Sum(w => ((w.FinishedAtUtc ?? DateTimeOffset.UtcNow) - w.StartedAtUtc).TotalMinutes),
            Sets = workouts.Sum(w => w.Sets),
            Reps = workouts.Sum(w => w.Reps),
            WeightKg = workouts.Sum(w => w.WeightKg)
        });
    }
}
