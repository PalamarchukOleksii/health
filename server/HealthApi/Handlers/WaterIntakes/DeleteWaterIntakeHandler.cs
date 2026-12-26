using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.WaterIntakes;

public class DeleteWaterIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        var deleted = await db.WaterIntakes
            .Where(w => w.Id == id && w.UserId == userId)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? Results.NotFound() : Results.NoContent();
    }
}