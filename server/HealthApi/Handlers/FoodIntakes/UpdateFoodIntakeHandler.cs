using HealthApi.Data;
using HealthApi.Enums;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodIntakes;

public record UpdateFoodIntakeRequest(int QuantityGrams, MealType MealType);

public class UpdateFoodIntakeHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(
        Guid id,
        Guid userId,
        UpdateFoodIntakeRequest request,
        CancellationToken ct = default)
    {
        if (request.QuantityGrams <= 0)
        {
            return Results.BadRequest("Quantity must be greater than zero.");
        }

        if (!Enum.IsDefined(request.MealType))
        {
            return Results.BadRequest("Unknown meal type.");
        }

        var updated = await db.FoodIntakes
            .Where(f => f.Id == id && f.UserId == userId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(f => f.QuantityGrams, request.QuantityGrams)
                .SetProperty(f => f.MealType, request.MealType), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}
