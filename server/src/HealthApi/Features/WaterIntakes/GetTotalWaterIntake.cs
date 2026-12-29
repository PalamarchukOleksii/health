using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class GetTotalWaterIntake
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);

        var totalMl = await db.WaterIntakes
            .Where(WaterIntake.RecordedOn(targetDate))
            .Where(w => w.UserId == user.UserId)
            .SumAsync(w => (int?)w.AmountMl, ct) ?? 0;

        return Results.Ok(totalMl);
    }
}