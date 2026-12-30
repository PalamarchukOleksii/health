using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class UpdateWaterIntake
{
    public record Request(
        [Range(1, int.MaxValue, ErrorMessage = "Amount must be greater than zero.")] int AmountMl,
        DateTimeOffset? RecordedAtUtc,
        [Required] string Drink = "Water",
        [Range(0, 200)] int HydrationPercent = 100);

    public static async Task<IResult> Handle(
        Guid id,
        CurrentUser user,
        AppDbContext db,
        Request request,
        CancellationToken ct = default)
    {
        var recordedAtUtc = request.RecordedAtUtc?.ToUniversalTime();

        var updated = await db.WaterIntakes
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.AmountMl, request.AmountMl)
                .SetProperty(w => w.Drink, request.Drink)
                .SetProperty(w => w.HydrationPercent, request.HydrationPercent)
                .SetProperty(w => w.RecordedAtUtc, w => recordedAtUtc ?? w.RecordedAtUtc), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}