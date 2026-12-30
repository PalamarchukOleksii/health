using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class DeleteAccount
{
    public record Request([Required] string Password);

    public static async Task<IResult> Handle([FromBody] Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var passwordHash = await db.Users
            .Where(u => u.Id == user.UserId)
            .Select(u => u.PasswordHash)
            .FirstOrDefaultAsync(ct);

        if (passwordHash is null)
            return Results.Unauthorized();

        if (!PasswordHasher.Verify(request.Password, passwordHash))
            return Results.Problem("Wrong password.", statusCode: StatusCodes.Status403Forbidden);

        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        await db.FoodIntakes.Where(f => f.UserId == user.UserId).ExecuteDeleteAsync(ct);
        await db.RecipeIngredients.Where(i => i.Recipe.UserId == user.UserId).ExecuteDeleteAsync(ct);
        await db.Foods.Where(f => f.UserId == user.UserId).ExecuteDeleteAsync(ct);
        await db.Workouts.Where(w => w.UserId == user.UserId).ExecuteDeleteAsync(ct);
        await db.Exercises.Where(e => e.UserId == user.UserId).ExecuteDeleteAsync(ct);
        await db.Users.Where(u => u.Id == user.UserId).ExecuteDeleteAsync(ct);

        await transaction.CommitAsync(ct);

        return Results.NoContent();
    }
}
