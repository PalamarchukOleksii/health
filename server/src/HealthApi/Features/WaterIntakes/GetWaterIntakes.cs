using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetWaterIntakes
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);

        var entries = await db.WaterIntakes
            .AsNoTracking()
            .Where(WaterIntake.RecordedOn(targetDate))
            .Where(w => w.UserId == user.UserId)
            .OrderByDescending(w => w.RecordedAtUtc)
            .Select(w => new { w.Id, w.AmountMl, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(entries);
    }
}