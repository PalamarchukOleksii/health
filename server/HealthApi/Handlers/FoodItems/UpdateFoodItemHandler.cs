using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.FoodItems;

public record UpdateFoodItemRequest(string Name, decimal ProteinGramsPerGram, decimal CarbohydratesGramsPerGram, decimal FatGramsPerGram);

public class UpdateFoodItemHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(Guid id, Guid userId, UpdateFoodItemRequest request, CancellationToken ct = default)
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

        var foodItem = await db.FoodItems
            .FirstOrDefaultAsync(f => f.Id == id && f.UserId == userId, ct);

        if (foodItem is null)
        {
            return Results.NotFound();
        }

        var normalizedName = request.Name.Trim();

        var duplicateExists = await db.FoodItems
            .AsNoTracking()
            .AnyAsync(
                f => f.Id != id
                     && f.Name == normalizedName
                     && (f.UserId == null || f.UserId == userId),
                ct);

        if (duplicateExists)
        {
            return Results.Conflict("Food item already exists.");
        }

        foodItem.Name = normalizedName;
        foodItem.ProteinGramsPerGram = request.ProteinGramsPerGram;
        foodItem.CarbohydratesGramsPerGram = request.CarbohydratesGramsPerGram;
        foodItem.FatGramsPerGram = request.FatGramsPerGram;

        await db.SaveChangesAsync(ct);

        return Results.NoContent();
    }
}