using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.FoodIntakes;

public static class GetDailyFoodIntake
{
    public static async Task<IResult> Handle(
        DateOnly? date,
        UserTimeZone timeZone,
        [Range(1, 366)] int days,
        CurrentUser user,
        AppDbContext db,
        CancellationToken ct = default)
    {
        var entries = await db.FoodIntakes
            .AsNoTracking()
            .Include(f => f.Food)
            .Where(FoodIntake.RecordedOn(date, timeZone, days))
            .Where(f => f.UserId == user.UserId)
            .ToListAsync(ct);

        return Results.Ok(entries
            .GroupBy(e => timeZone.DateOf(e.RecordedAtUtc))
            .OrderBy(day => day.Key)
            .Select(day => new
            {
                Date = day.Key,
                Calories = day.Sum(e => e.Calories),
                ProteinGrams = day.Sum(e => e.ProteinGrams),
                CarbohydratesGrams = day.Sum(e => e.CarbohydratesGrams),
                FatGrams = day.Sum(e => e.FatGrams)
            }));
    }
}
