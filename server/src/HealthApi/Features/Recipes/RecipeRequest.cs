using System.ComponentModel.DataAnnotations;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Recipes;

public record RecipeRequest(
    [Required] string Name,
    [Required, MinLength(1, ErrorMessage = "Add at least one ingredient.")] Dictionary<Guid, int> FoodQuantities) : IValidatableObject
{
    IEnumerable<ValidationResult> IValidatableObject.Validate(ValidationContext context)
    {
        if (FoodQuantities.Values.Any(quantity => quantity <= 0))
        {
            yield return new ValidationResult("Quantity must be greater than zero.", [nameof(FoodQuantities)]);
        }
    }

    // Null when a food is unknown or is a recipe itself.
    public async Task<List<RecipeIngredient>?> GetIngredients(Guid userId, AppDbContext db, CancellationToken ct)
    {
        var foods = await db.Foods
            .Where(Food.VisibleTo(userId))
            .Where(f => FoodQuantities.Keys.Contains(f.Id) && !f.Ingredients.Any())
            .ToListAsync(ct);

        return foods.Count == FoodQuantities.Count
            ? foods.Select(f => new RecipeIngredient { Food = f, QuantityGrams = FoodQuantities[f.Id] }).ToList()
            : null;
    }
}
