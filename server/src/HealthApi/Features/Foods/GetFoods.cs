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
            IsFavorite = favorites.Contains(f.Id),
            LastLoggedAtUtc = lastLogged.GetValueOrDefault(f.Id)
        }));
    }
}
