using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Recipes;

public static class GetRecipe
{
    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var recipe = await db.Foods
            .Where(f => f.Id == id && f.UserId == user.UserId && f.Ingredients.Any())
            .Select(f => new
            {
                f.Id,
                f.Name,
                Ingredients = f.Ingredients
                    .OrderBy(i => i.Food.Name)
                    .Select(i => new { i.FoodId, i.QuantityGrams })
                    .ToList()
            })
            .FirstOrDefaultAsync(ct);

        return recipe is null ? Results.NotFound() : Results.Ok(recipe);
    }
}
