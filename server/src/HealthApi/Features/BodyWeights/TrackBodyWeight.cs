using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;

namespace HealthApi.Features.BodyWeights;

public static class TrackBodyWeight
{
    public record Request(
        [Range(1.0, 1000.0, ErrorMessage = "Weight must be between 1 and 1000 kg.")] decimal WeightKg,
        DateTimeOffset RecordedAtUtc);

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var weight = new BodyWeight
        {
            UserId = user.UserId,
            WeightKg = request.WeightKg,
            RecordedAtUtc = request.RecordedAtUtc.ToUniversalTime()
        };

        db.BodyWeights.Add(weight);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { weight.Id, weight.WeightKg, weight.RecordedAtUtc });
    }
}
