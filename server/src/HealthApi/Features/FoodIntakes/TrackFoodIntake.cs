using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class TrackFoodIntake
{
    public record Request(
        [Required, MinLength(1, ErrorMessage = "At least one food item is required.")] Dictionary<Guid, int> FoodItemQuantities,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType MealType,
        DateTimeOffset? RecordedAtUtc) : IValidatableObject
    {
        IEnumerable<ValidationResult> IValidatableObject.Validate(ValidationContext context)
        {
            if (FoodItemQuantities.Values.Any(quantity => quantity <= 0))
            {
                yield return new ValidationResult("Quantity must be greater than zero.", [nameof(FoodItemQuantities)]);
            }
        }
    }

    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, Request request, CancellationToken ct = default)
    {
        var foodItemIds = request.FoodItemQuantities.Keys.ToList();

        var foodItems = await db.FoodItems
            .Where(FoodItem.VisibleTo(user.UserId))
            .Where(f => foodItemIds.Contains(f.Id))
            .ToListAsync(ct);

        if (foodItems.Count != foodItemIds.Count)
        {
            var foundIds = foodItems.Select(f => f.Id).ToHashSet();
            var missingIds = foodItemIds.Where(id => !foundIds.Contains(id)).ToArray();
            return Results.BadRequest(new { error = "Unknown or inaccessible food items.", missingIds });
        }

        var foodIntakes = foodItems.Select(f => new FoodIntake
        {
            Id = Guid.NewGuid(),
            UserId = user.UserId,
            FoodItem = f,
            QuantityGrams = request.FoodItemQuantities[f.Id],
            MealType = request.MealType,
            RecordedAtUtc = request.RecordedAtUtc?.ToUniversalTime() ?? DateTimeOffset.UtcNow
        }).ToList();

        await db.FoodIntakes.AddRangeAsync(foodIntakes, ct);
        await db.SaveChangesAsync(ct);

        var response = foodIntakes.Select(f => new
        {
            f.Id,
            f.FoodItemId,
            FoodItemName = f.FoodItem.Name,
            f.QuantityGrams,
            f.MealType,
            f.Calories,
            f.RecordedAtUtc
        });

        return Results.Created((string?)null, response);
    }
}