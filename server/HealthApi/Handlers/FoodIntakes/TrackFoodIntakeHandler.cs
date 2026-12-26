using HealthApi.Data;
using HealthApi.Enums;
using HealthApi.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public record TrackFoodIntakeRequest(Dictionary<Guid, int> FoodItemQuantities, MealType MealType);

public class TrackFoodIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid userId, TrackFoodIntakeRequest request, CancellationToken ct = default)
    {
        if (request.FoodItemQuantities is null || request.FoodItemQuantities.Count == 0)
        {
            return Results.BadRequest("At least one food item is required.");
        }

        if (!Enum.IsDefined(request.MealType))
        {
            return Results.BadRequest("Unknown meal type.");
        }

        if (request.FoodItemQuantities.Values.Any(quantity => quantity <= 0))
        {
            return Results.BadRequest("Quantity must be greater than zero.");
        }

        var foodItemIds = request.FoodItemQuantities.Keys.ToList();

        var foodItems = await db.FoodItems
            .AsNoTracking()
            .Where(f => foodItemIds.Contains(f.Id) && (f.UserId == null || f.UserId == userId))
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
            UserId = userId,
            FoodItemId = f.Id,
            QuantityGrams = request.FoodItemQuantities[f.Id],
            MealType = request.MealType,
            RecordedAtUtc = DateTimeOffset.UtcNow
        }).ToList();

        await db.FoodIntakes.AddRangeAsync(foodIntakes, ct);
        await db.SaveChangesAsync(ct);

        var foodItemsById = foodItems.ToDictionary(f => f.Id);

        var response = foodIntakes.Select(f => new
        {
            f.Id,
            f.FoodItemId,
            FoodItemName = foodItemsById[f.FoodItemId].Name,
            f.QuantityGrams,
            f.MealType,
            Calories = f.QuantityGrams * foodItemsById[f.FoodItemId].Calories,
            f.RecordedAtUtc
        });

        return Results.Created("/api/v1/food-intakes", response);
    }
}