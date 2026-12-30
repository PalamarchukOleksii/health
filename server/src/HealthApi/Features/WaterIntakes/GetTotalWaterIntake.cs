using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetTotalWaterIntake
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        [Range(1, 366)] int? days,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.WaterIntakes
            .Where(WaterIntake.RecordedOn(date, timeZone, days ?? 1))
            .Where(w => w.UserId == user.UserId)
            .Select(w => new { HydrationMl = w.AmountMl * w.HydrationPercent / 100m, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(new
        {
            AmountMl = decimal.Round(entries.Sum(e => e.HydrationMl)),
            DaysLogged = entries.Select(e => timeZone.DateOf(e.RecordedAtUtc)).Distinct().Count()
        });
    }
}