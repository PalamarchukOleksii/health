using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.WaterIntakes;

public class GetTotalWaterIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        DateOnly? date,
        Guid userId,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var startUtc = new DateTimeOffset(targetDate.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var endUtc = startUtc.AddDays(1);

        var totalMl = await db.WaterIntakes
            .Where(w => w.UserId == userId
                && w.RecordedAtUtc >= startUtc
                && w.RecordedAtUtc < endUtc)
            .SumAsync(w => (int?)w.AmountMl, ct) ?? 0;

        return Results.Ok(totalMl);
    }
}