using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.BodyWeights;

public static class GetBodyWeights
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var weights = await db.BodyWeights
            .AsNoTracking()
            .Where(w => w.UserId == user.UserId)
            .OrderByDescending(w => w.RecordedAtUtc)
            .Select(w => new { w.Id, w.WeightKg, w.RecordedAtUtc })
            .ToListAsync(ct);

        return Results.Ok(weights);
    }
}
