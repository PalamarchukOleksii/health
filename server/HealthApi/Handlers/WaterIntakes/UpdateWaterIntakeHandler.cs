using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.WaterIntakes;

public record UpdateWaterIntakeRequest(int AmountMl);

public class UpdateWaterIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        Guid id,
        Guid userId,
        UpdateWaterIntakeRequest request,
        CancellationToken ct = default)
    {
        if (request.AmountMl <= 0)
        {
            return Results.BadRequest("Amount must be greater than zero.");
        }

        var updated = await db.WaterIntakes
            .Where(w => w.Id == id && w.UserId == userId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(w => w.AmountMl, request.AmountMl), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}