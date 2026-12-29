using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class UpdateFood
{
    public record Request(
        [Required] string Name,
        [Range(0.0, 1.0)] decimal ProteinGramsPerGram,
        [Range(0.0, 1.0)] decimal CarbohydratesGramsPerGram,
        [Range(0.0, 1.0)] decimal FatGramsPerGram) : IValidatableObject
    {
        IEnumerable<ValidationResult> IValidatableObject.Validate(ValidationContext context)
        {
            if (!Food.FitsInOneGram(ProteinGramsPerGram, CarbohydratesGramsPerGram, FatGramsPerGram))
            {
                yield return new ValidationResult("Nutrients are per gram of food and cannot add up to more than 1.");
            }
        }
    }

    public static async Task<IResult> Handle(Guid id, CurrentUser user, AppDbContext db, Request request, CancellationToken ct = default)
    {
        var food = await db.Foods
            .FirstOrDefaultAsync(f => f.Id == id && f.UserId == user.UserId, ct);

        if (food is null)
        {
            return Results.NotFound();
        }

        var normalizedName = request.Name.Trim();

        var duplicateExists = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .AnyAsync(f => f.Id != id && f.Name == normalizedName, ct);

        if (duplicateExists)
        {
            return Results.Conflict("Food already exists.");
        }

        food.Name = normalizedName;
        food.ProteinGramsPerGram = request.ProteinGramsPerGram;
        food.CarbohydratesGramsPerGram = request.CarbohydratesGramsPerGram;
        food.FatGramsPerGram = request.FatGramsPerGram;

        await db.SaveChangesAsync(ct);

        return Results.NoContent();
    }
}