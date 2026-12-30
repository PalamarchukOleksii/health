using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class GetFoods
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var foods = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .ToListAsync(ct);

        var favorites = await db.FavoriteFoods
            .Where(f => f.UserId == user.UserId)
            .Select(f => f.FoodId)
            .ToHashSetAsync(ct);

        var recipes = await db.RecipeIngredients
            .Where(i => i.Recipe.UserId == user.UserId)
            .Select(i => i.RecipeId)
            .ToHashSetAsync(ct);

        var portions = (await db.FoodPortions
            .Where(p => p.UserId == user.UserId)
            .OrderBy(p => p.Grams)
            .Select(p => new { p.FoodId, p.Name, p.Grams })
            .ToListAsync(ct)).ToLookup(p => p.FoodId, p => new { p.Name, p.Grams });

        var lastLogged = await db.FoodIntakes
            .Where(f => f.UserId == user.UserId && f.FoodId != null)
            .GroupBy(f => f.FoodId!.Value)
            .Select(g => new { FoodId = g.Key, AtUtc = g.Max(f => f.RecordedAtUtc) })
            .ToDictionaryAsync(f => f.FoodId, f => (DateTimeOffset?)f.AtUtc, ct);

        return Results.Ok(foods.Select(f => new
        {
            f.Id,
            f.UserId,
            f.Name,
            f.Barcode,
            f.ProteinGramsPerGram,
            f.CarbohydratesGramsPerGram,
            f.FatGramsPerGram,
            f.AlcoholGramsPerGram,
            f.CaloriesPerGram,
            IsRecipe = recipes.Contains(f.Id),
            Portions = portions[f.Id],
            IsFavorite = favorites.Contains(f.Id),
            LastLoggedAtUtc = lastLogged.GetValueOrDefault(f.Id)
        }));
    }
}
