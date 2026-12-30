using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class UpdateQuickFoodIntake
{
    public record Request(
        [Required] string Name,
        [Range(0.0, 10000.0)] decimal ProteinGrams,
        [Range(0.0, 10000.0)] decimal CarbohydratesGrams,
        [Range(0.0, 10000.0)] decimal FatGrams,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType MealType);

    public static async Task<IResult> Handle(Guid id, Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var updated = await db.FoodIntakes
            .Where(f => f.Id == id && f.UserId == user.UserId && f.FoodId == null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(f => f.QuickName, request.Name.Trim())
                .SetProperty(f => f.QuickProteinGrams, request.ProteinGrams)
                .SetProperty(f => f.QuickCarbohydratesGrams, request.CarbohydratesGrams)
                .SetProperty(f => f.QuickFatGrams, request.FatGrams)
                .SetProperty(f => f.MealType, request.MealType), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}
