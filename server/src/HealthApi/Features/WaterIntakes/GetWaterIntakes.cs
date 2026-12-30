using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetWaterIntakes
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.WaterIntakes
            .AsNoTracking()
            .Where(WaterIntake.RecordedOn(date, timeZone))
            .Where(w => w.UserId == user.UserId)
            .OrderByDescending(w => w.RecordedAtUtc)
            .Select(w => new { w.Id, w.AmountMl, w.Drink, w.HydrationPercent, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(entries);
    }
}