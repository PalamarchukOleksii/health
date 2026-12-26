using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodItems;

public record CreateFoodItemRequest(string Name, decimal ProteinGramsPerGram, decimal CarbohydratesGramsPerGram, decimal FatGramsPerGram);

public class CreateFoodItemHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(CreateFoodItemRequest request, Guid userId, CancellationToken ct = default)
    {
        var error = FoodItemValidation.Validate(
            request.Name,
            request.ProteinGramsPerGram,
            request.CarbohydratesGramsPerGram,
            request.FatGramsPerGram);

        if (error is not null)
        {
            return Results.BadRequest(error);
        }

        var normalizedName = request.Name.Trim();

        var exists = await db.FoodItems
            .AsNoTracking()
            .AnyAsync(
                u => u.Name == normalizedName && (u.UserId == null || u.UserId == userId),
                ct);

        if (exists)
        {
            return Results.Conflict("Food item already exists.");
        }

        var foodItem = new Models.FoodItem
        {
            Id = Guid.NewGuid(),
            Name = normalizedName,
            UserId = userId,
            ProteinGramsPerGram = request.ProteinGramsPerGram,
            CarbohydratesGramsPerGram = request.CarbohydratesGramsPerGram,
            FatGramsPerGram = request.FatGramsPerGram
        };

        db.FoodItems.Add(foodItem);
        await db.SaveChangesAsync(ct);

        return Results.Created($"/api/v1/food-items/{foodItem.Id}", foodItem);
    }
}