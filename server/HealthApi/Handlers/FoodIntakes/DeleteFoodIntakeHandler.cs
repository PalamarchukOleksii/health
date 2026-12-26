using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public class DeleteFoodIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        var deleted = await db.FoodIntakes
            .Where(f => f.Id == id && f.UserId == userId)
            .ExecuteDeleteAsync(ct);

        return deleted == 0 ? Results.NotFound() : Results.NoContent();
    }
}
