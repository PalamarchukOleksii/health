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
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var totalMl = await db.WaterIntakes
            .Where(WaterIntake.RecordedOn(date, timeZone))
            .Where(w => w.UserId == user.UserId)
            .SumAsync(w => (int?)w.AmountMl, ct) ?? 0;

        return Results.Ok(totalMl);
    }
}