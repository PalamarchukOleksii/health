using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;

namespace HealthApi.Features.FoodIntakes;

public static class TrackQuickFoodIntake
{
    public record Request(
        [Required] string Name,
        [Range(0.0, 10000.0)] decimal ProteinGrams,
        [Range(0.0, 10000.0)] decimal CarbohydratesGrams,
        [Range(0.0, 10000.0)] decimal FatGrams,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType MealType,
        DateTimeOffset? RecordedAtUtc);

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var entry = new FoodIntake
        {
            Id = Guid.NewGuid(),
            UserId = user.UserId,
            QuickName = request.Name.Trim(),
            QuickProteinGrams = request.ProteinGrams,
            QuickCarbohydratesGrams = request.CarbohydratesGrams,
            QuickFatGrams = request.FatGrams,
            MealType = request.MealType,
            RecordedAtUtc = request.RecordedAtUtc?.ToUniversalTime() ?? DateTimeOffset.UtcNow
        };

        db.FoodIntakes.Add(entry);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, new { entry.Id });
    }
}
