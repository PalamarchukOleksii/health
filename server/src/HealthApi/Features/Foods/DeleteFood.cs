using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace HealthApi.Features.Foods;

public static class DeleteFood
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        try
        {
            var deleted = await db.Foods
                .Where(f => f.Id == id && f.UserId == user.UserId)
                .ExecuteDeleteAsync(ct);

            return deleted == 0 ? Results.NotFound() : Results.NoContent();
        }
        catch (PostgresException ex) when (ex.SqlState
            is PostgresErrorCodes.RestrictViolation or PostgresErrorCodes.ForeignKeyViolation)
        {
            return Results.Problem("Food is used by logged food intakes or recipes and cannot be deleted.", statusCode: StatusCodes.Status409Conflict);
        }
    }
}