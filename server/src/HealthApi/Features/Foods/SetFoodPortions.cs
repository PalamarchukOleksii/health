using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class SetFoodPortions
{
    public record Portion(
        [Required] string Name,
        [Range(1, int.MaxValue, ErrorMessage = "Portion weight must be greater than zero.")] int Grams);

    public record Request([Required] List<Portion> Portions);

    public static async Task<IResult> Handle(Guid id, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        if (!await db.Foods.Where(Food.VisibleTo(user.UserId)).AnyAsync(f => f.Id == id, ct))
            return Results.NotFound();

        var portions = request.Portions
            .Select(p => new FoodPortion { UserId = user.UserId, FoodId = id, Name = p.Name.Trim(), Grams = p.Grams })
            .ToList();
        if (portions.DistinctBy(p => p.Name).Count() != portions.Count)
            return Results.Problem("This food already has a portion with this name.", statusCode: StatusCodes.Status409Conflict);

        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        await db.FoodPortions
            .Where(p => p.UserId == user.UserId && p.FoodId == id)
            .ExecuteDeleteAsync(ct);
        db.FoodPortions.AddRange(portions);
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Results.NoContent();
    }
}
