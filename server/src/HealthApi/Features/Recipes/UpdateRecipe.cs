using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Recipes;

public static class UpdateRecipe
{
    public record Request(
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

    public static async Task<IResult> Handle(Guid id, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var recipe = await db.Foods
            .Include(f => f.Ingredients)
            .FirstOrDefaultAsync(f => f.Id == id && f.UserId == user.UserId && f.Ingredients.Any(), ct);
        if (recipe is null)
        {
            return Results.NotFound();
        }

        var name = request.Name.Trim();
        if (await db.Foods.Where(Food.VisibleTo(user.UserId)).AnyAsync(f => f.Id != id && f.Name == name, ct))
        {
            return Results.Problem("Food already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        var ingredients = await request.GetIngredients(user.UserId, db, ct);
        if (ingredients is null)
        {
            return Results.Problem("Unknown ingredient.", statusCode: StatusCodes.Status400BadRequest);
        }

        db.RecipeIngredients.RemoveRange(recipe.Ingredients);
        recipe.Name = name;
        recipe.Ingredients = ingredients;
        recipe.SetNutrientsFromIngredients();
        await db.SaveChangesAsync(ct);

        return Results.NoContent();
    }
}
