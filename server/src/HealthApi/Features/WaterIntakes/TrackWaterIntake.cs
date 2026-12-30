using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;

namespace HealthApi.Features.WaterIntakes;

public static class TrackWaterIntake
{
    public record Request(
        [Range(1, int.MaxValue, ErrorMessage = "Amount must be greater than zero.")] int AmountMl,
        DateTimeOffset? RecordedAtUtc,
        [Required] string Drink = "Water",
        [Range(0, 200)] int HydrationPercent = 100);

    public static async Task<IResult> Handle(
        Request request,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entry = new WaterIntake
        {
            UserId = user.UserId,
            AmountMl = request.AmountMl,
            Drink = request.Drink,
            HydrationPercent = request.HydrationPercent,
            RecordedAtUtc = request.RecordedAtUtc?.ToUniversalTime() ?? DateTimeOffset.UtcNow
        };

        db.WaterIntakes.Add(entry);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { entry.Id, entry.AmountMl, entry.Drink, entry.HydrationPercent, entry.RecordedAtUtc });
    }
}