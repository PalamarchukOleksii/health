using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.WaterIntakes;

public static class DeleteWaterIntake
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var deleted = await db.WaterIntakes
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? Results.NotFound() : Results.NoContent();
    }
}