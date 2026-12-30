using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetWaterIntake
{
    public static async Task<IResult> Handle(
        Guid id,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entry = await db.WaterIntakes
            .AsNoTracking()
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .Select(w => new { w.Id, w.AmountMl, w.Drink, w.HydrationPercent, w.RecordedAtUtc })
            .FirstOrDefaultAsync(ct);

        return entry is null
            ? Results.NotFound()
            : Results.Ok(entry);
    }
}