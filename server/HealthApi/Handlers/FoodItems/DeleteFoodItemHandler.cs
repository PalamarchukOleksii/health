using HealthApi.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace HealthApi.Handlers.FoodItems;

public class DeleteFoodItemHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid id, Guid userId, CancellationToken ct = default)
    {
        try
        {
            var deleted = await db.FoodItems
                .Where(f => f.Id == id && f.UserId == userId)
                .ExecuteDeleteAsync(ct);

            return deleted == 0 ? Results.NotFound() : Results.NoContent();
        }
        // PostgreSQL 18 reports RESTRICT as restrict_violation, older versions as foreign_key_violation.
        catch (PostgresException ex) when (ex.SqlState
            is PostgresErrorCodes.RestrictViolation or PostgresErrorCodes.ForeignKeyViolation)
        {
            return Results.Conflict("Food item is used by logged food intakes and cannot be deleted.");
        }
    }
}