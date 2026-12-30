using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.BodyWeights;

public static class DeleteBodyWeight
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var deleted = await db.BodyWeights
            .Where(w => w.Id == id && w.UserId == user.UserId)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? Results.NotFound() : Results.NoContent();
    }
}
