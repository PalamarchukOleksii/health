using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.WaterIntakes;

public class GetWaterIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        Guid id,
        Guid userId,
        CancellationToken ct = default)
    {
        var entry = await db.WaterIntakes
            .AsNoTracking()
            .Where(w => w.Id == id && w.UserId == userId)
            .Select(w => new { w.Id, w.AmountMl, w.RecordedAtUtc })
            .FirstOrDefaultAsync(ct);

        return entry is null
            ? Results.NotFound()
            : Results.Ok(entry);
    }
}