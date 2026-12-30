using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetDailyWaterIntake
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        [Range(1, 366)] int days,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.WaterIntakes
            .Where(WaterIntake.RecordedOn(date, timeZone, days))
            .Where(w => w.UserId == user.UserId)
            .Select(w => new { w.AmountMl, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(entries
            .GroupBy(e => timeZone.DateOf(e.RecordedAtUtc))
            .OrderBy(day => day.Key)
            .Select(day => new { Date = day.Key, AmountMl = day.Sum(e => e.AmountMl) }));
    }
}
