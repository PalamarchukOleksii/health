using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Foods;

public static class CreateFood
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

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var normalizedName = request.Name.Trim();

        var exists = await db.Foods
            .AsNoTracking()
            .Where(Food.VisibleTo(user.UserId))
            .AnyAsync(f => f.Name == normalizedName, ct);

        if (exists)
        {
            return Results.Problem("Food already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        var food = new Food
        {
            Id = Guid.NewGuid(),
            Name = normalizedName,
            UserId = user.UserId,
            ProteinGramsPerGram = request.ProteinGramsPerGram,
            CarbohydratesGramsPerGram = request.CarbohydratesGramsPerGram,
            FatGramsPerGram = request.FatGramsPerGram
        };

        db.Foods.Add(food);
        await db.SaveChangesAsync(ct);

        return Results.Created((string?)null, food);
    }
}