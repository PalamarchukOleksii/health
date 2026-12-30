using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Recipes;

public static class CreateRecipe
{
    public static async Task<IResult> Handle(RecipeRequest request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var name = request.Name.Trim();
        if (await db.Foods.Where(Food.VisibleTo(user.UserId)).AnyAsync(f => f.Name == name, ct))
        {
            return Results.Problem("Food already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        var ingredients = await request.GetIngredients(user.UserId, db, ct);
        if (ingredients is null)
        {
            return Results.Problem("Unknown ingredient.", statusCode: StatusCodes.Status400BadRequest);
        }

        var recipe = new Food { Id = Guid.NewGuid(), UserId = user.UserId, Name = name, Ingredients = ingredients };
        recipe.SetNutrientsFromIngredients();
        db.Foods.Add(recipe);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { recipe.Id });
    }
}
