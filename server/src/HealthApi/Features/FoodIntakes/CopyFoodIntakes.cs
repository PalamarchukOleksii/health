using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class CopyFoodIntakes
{
    // Without a meal type the whole day is copied.
    public record Request(
        DateOnly ToDate,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType? MealType);

    public static async Task<IResult> Handle(
        DateOnly date,
        UserTimeZone timeZone,
        Request request,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.FoodIntakes
            .AsNoTracking()
            .Where(FoodIntake.RecordedOn(date, timeZone))
            .Where(f => f.UserId == user.UserId
                && (!request.MealType.HasValue || f.MealType == request.MealType.Value))
            .ToListAsync(ct);

        db.FoodIntakes.AddRange(entries.Select(f => new FoodIntake
        {
            Id = Guid.NewGuid(),
            UserId = f.UserId,
            FoodId = f.FoodId,
            QuantityGrams = f.QuantityGrams,
            MealType = f.MealType,
            RecordedAtUtc = timeZone.MoveTo(request.ToDate, f.RecordedAtUtc),
            QuickName = f.QuickName,
            QuickProteinGrams = f.QuickProteinGrams,
            QuickCarbohydratesGrams = f.QuickCarbohydratesGrams,
            QuickFatGrams = f.QuickFatGrams
        }));
        await db.SaveChangesAsync(ct);

        return Results.NoContent();
    }
}
