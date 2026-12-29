using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Goals;

public static class SetGoals
{
    public record Request(
        [Range(1, int.MaxValue, ErrorMessage = "Water goal must be greater than zero.")] int? WaterMl,
        [Range(1, int.MaxValue, ErrorMessage = "Protein goal must be greater than zero.")] int? ProteinGrams,
        [Range(1, int.MaxValue, ErrorMessage = "Carbs goal must be greater than zero.")] int? CarbohydratesGrams,
        [Range(1, int.MaxValue, ErrorMessage = "Fat goal must be greater than zero.")] int? FatGrams);

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var updated = await db.DailyGoals
            .Where(g => g.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(g => g.WaterMl, request.WaterMl)
                .SetProperty(g => g.ProteinGrams, request.ProteinGrams)
                .SetProperty(g => g.CarbohydratesGrams, request.CarbohydratesGrams)
                .SetProperty(g => g.FatGrams, request.FatGrams), ct);

        if (updated == 0)
        {
            db.DailyGoals.Add(new DailyGoals
            {
                UserId = user.UserId,
                WaterMl = request.WaterMl,
                ProteinGrams = request.ProteinGrams,
                CarbohydratesGrams = request.CarbohydratesGrams,
                FatGrams = request.FatGrams
            });
            await db.SaveChangesAsync(ct);
        }

        return Results.NoContent();
    }
}
