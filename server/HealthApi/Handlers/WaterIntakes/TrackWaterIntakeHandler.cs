using HealthApi.Data;
using HealthApi.Models;

namespace HealthApi.Handlers.WaterIntakes;

public record TrackWaterIntakeRequest(int AmountMl);

public class TrackWaterIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        TrackWaterIntakeRequest request,
        Guid userId,
        CancellationToken ct = default)
    {
        if (request.AmountMl <= 0)
        {
            return Results.BadRequest("Amount must be greater than zero.");
        }

        var entry = new WaterIntake
        {
            UserId = userId,
            AmountMl = request.AmountMl,
            RecordedAtUtc = DateTimeOffset.UtcNow
        };

        db.WaterIntakes.Add(entry);
        await db.SaveChangesAsync(ct);

        return Results.Created($"/api/v1/water/{entry.Id}", new { entry.Id, entry.AmountMl, entry.RecordedAtUtc });
    }
}