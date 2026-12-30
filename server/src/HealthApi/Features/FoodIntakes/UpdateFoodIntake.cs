using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class UpdateFoodIntake
{
    public record Request(
        [Range(1, int.MaxValue, ErrorMessage = "Quantity must be greater than zero.")] int QuantityGrams,
        [EnumDataType(typeof(MealType), ErrorMessage = "Unknown meal type.")] MealType MealType,
        DateTimeOffset? RecordedAtUtc);

    public static async Task<IResult> Handle(
        Guid id,
        CurrentUser user,
        AppDbContext db,
        Request request,
        CancellationToken ct = default)
    {
        var recordedAtUtc = request.RecordedAtUtc?.ToUniversalTime();

        var updated = await db.FoodIntakes
            .Where(f => f.Id == id && f.UserId == user.UserId && f.FoodId != null)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(f => f.QuantityGrams, request.QuantityGrams)
                .SetProperty(f => f.MealType, request.MealType)
                .SetProperty(f => f.RecordedAtUtc, f => recordedAtUtc ?? f.RecordedAtUtc), ct);

        return updated == 0 ? Results.NotFound() : Results.Ok();
    }
}
