using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class TrackFoodIntake
{
    public record Request(
        [Required, MinLength(1, ErrorMessage = "At least one food is required.")] Dictionary<Guid, int> FoodQuantities,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType MealType,
        DateTimeOffset? RecordedAtUtc) : IValidatableObject
    {
        IEnumerable<ValidationResult> IValidatableObject.Validate(ValidationContext context)
        {
            if (FoodQuantities.Values.Any(quantity => quantity <= 0))
            {
                yield return new ValidationResult("Quantity must be greater than zero.", [nameof(FoodQuantities)]);
            }
        }
    }

    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, Request request, CancellationToken ct = default)
    {
        var foodIds = request.FoodQuantities.Keys.ToList();

        var foods = await db.Foods
            .Where(Food.VisibleTo(user.UserId))
            .Where(f => foodIds.Contains(f.Id))
            .ToListAsync(ct);

        if (foods.Count != foodIds.Count)
        {
            var foundIds = foods.Select(f => f.Id).ToHashSet();
            var missingIds = foodIds.Where(id => !foundIds.Contains(id)).ToArray();
            return Results.Problem(
                "Unknown or inaccessible foods.",
                statusCode: StatusCodes.Status400BadRequest,
                extensions: new Dictionary<string, object?> { ["missingIds"] = missingIds });
        }

        var foodIntakes = foods.Select(f => new FoodIntake
        {
            Id = Guid.NewGuid(),
            UserId = user.UserId,
            Food = f,
            QuantityGrams = request.FoodQuantities[f.Id],
            MealType = request.MealType,
            RecordedAtUtc = request.RecordedAtUtc?.ToUniversalTime() ?? DateTimeOffset.UtcNow
        }).ToList();

        await db.FoodIntakes.AddRangeAsync(foodIntakes, ct);
        await db.SaveChangesAsync(ct);

        var response = foodIntakes.Select(f => new
        {
            f.Id,
            f.FoodId,
            FoodName = f.Food.Name,
            f.QuantityGrams,
            f.MealType,
            f.Calories,
            f.RecordedAtUtc
        });

        return Results.Created((string?)null, response);
    }
}