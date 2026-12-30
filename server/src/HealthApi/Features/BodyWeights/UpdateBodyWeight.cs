using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.BodyWeights;

public static class UpdateBodyWeight
{
    public record Request(
        [Range(1.0, 1000.0, ErrorMessage = "Weight must be between 1 and 1000 kg.")] decimal WeightKg,
        DateTimeOffset RecordedAtUtc);

    public static async Task<IResult> Handle(Guid id, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var updated = await db.BodyWeights
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.WeightKg, request.WeightKg)
                .SetProperty(w => w.RecordedAtUtc, request.RecordedAtUtc.ToUniversalTime()), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}
