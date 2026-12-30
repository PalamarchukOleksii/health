using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class UpdateFood
{
    public record Request(
        [Required] string Name,
        [Range(0.0, 1.0)] decimal ProteinGramsPerGram,
        [Range(0.0, 1.0)] decimal CarbohydratesGramsPerGram,
        [Range(0.0, 1.0)] decimal FatGramsPerGram,
        [RegularExpression(@"^\d{8,14}$", ErrorMessage = "A barcode has 8 to 14 digits.")] string? Barcode) : IValidatableObject
    {
        IEnumerable<ValidationResult> IValidatableObject.Validate(ValidationContext context)
        {
            if (!Food.FitsInOneGram(ProteinGramsPerGram, CarbohydratesGramsPerGram, FatGramsPerGram))
            {
                yield return new ValidationResult("Nutrients are per gram of food and cannot add up to more than 1.");
            }
        }
    }

    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, Request request, CancellationToken ct = default)
    {
        var normalizedName = request.Name.Trim();

        var duplicateExists = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .AnyAsync(f => f.Id != id && f.Name == normalizedName, ct);

        if (duplicateExists)
        {
            return Results.Problem("Food already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        if (request.Barcode is not null && await db.Foods.Where(Food.VisibleTo(user.UserId)).AnyAsync(f => f.Id != id && f.Barcode == request.Barcode, ct))
        {
            return Results.Problem("Another food has this barcode.", statusCode: StatusCodes.Status409Conflict);
        }

        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var updated = await db.Foods
            .Where(f => f.Id == id && f.UserId == user.UserId && !f.Ingredients.Any())
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(f => f.Name, normalizedName)
                .SetProperty(f => f.Barcode, request.Barcode)
                .SetProperty(f => f.ProteinGramsPerGram, request.ProteinGramsPerGram)
                .SetProperty(f => f.CarbohydratesGramsPerGram, request.CarbohydratesGramsPerGram)
                .SetProperty(f => f.FatGramsPerGram, request.FatGramsPerGram), ct);

        if (updated == 0)
        {
            return Results.NotFound();
        }

        var recipes = await db.Foods
            .Include(f => f.Ingredients)
            .ThenInclude(i => i.Food)
            .Where(f => f.Ingredients.Any(i => i.FoodId == id))
            .ToListAsync(ct);
        recipes.ForEach(recipe => recipe.SetNutrientsFromIngredients());
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);

        return Results.NoContent();
    }
}