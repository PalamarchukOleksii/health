using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.WaterIntakes;

public class GetWaterIntakesHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        DateOnly? date,
        Guid userId,
        CancellationToken ct = default)
    {
        var targetDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var startUtc = new DateTimeOffset(targetDate.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var endUtc = startUtc.AddDays(1);

        var entries = await db.WaterIntakes
            .AsNoTracking()
            .Where(w => w.UserId == userId
                && w.RecordedAtUtc >= startUtc
                && w.RecordedAtUtc < endUtc)
            .OrderByDescending(w => w.RecordedAtUtc)
            .Select(w => new { w.Id, w.AmountMl, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(entries);
    }
}