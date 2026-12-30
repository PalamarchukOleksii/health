using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class ExportData
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var id = user.UserId;

        return Results.Ok(new
        {
            Username = await db.Users.Where(u => u.Id == id).Select(u => u.Username).FirstOrDefaultAsync(ct),
            Settings = await db.UserSettings.AsNoTracking().Where(s => s.UserId == id)
                .Select(s => new { s.QuickWaterMl, s.SwipeActions, s.SwipeLeftDeletes, s.Theme, s.Widgets }).FirstOrDefaultAsync(ct),
            Goals = await db.Goals.Where(g => g.UserId == id).OrderBy(g => g.StartDate)
                .Select(g => new { g.StartDate, g.WeightKg, g.WaterMl, g.ProteinGrams, g.CarbohydratesGrams, g.FatGrams }).ToListAsync(ct),
            BodyWeights = await db.BodyWeights.Where(w => w.UserId == id).OrderBy(w => w.RecordedAtUtc)
                .Select(w => new { w.RecordedAtUtc, w.WeightKg }).ToListAsync(ct),
            Drinks = await db.WaterIntakes.Where(w => w.UserId == id).OrderBy(w => w.RecordedAtUtc)
                .Select(w => new { w.RecordedAtUtc, w.Drink, w.AmountMl, w.HydrationPercent }).ToListAsync(ct),
            Foods = await db.Foods.Where(f => f.UserId == id).OrderBy(f => f.Name)
                .Select(f => new
                {
                    f.Name,
                    f.Barcode,
                    f.ProteinGramsPerGram,
                    f.CarbohydratesGramsPerGram,
                    f.FatGramsPerGram,
                    f.AlcoholGramsPerGram,
                    Ingredients = f.Ingredients.Select(i => new { i.Food.Name, i.QuantityGrams }).ToList()
                }).ToListAsync(ct),
            FavoriteFoods = await db.FavoriteFoods.Where(f => f.UserId == id).OrderBy(f => f.Food.Name).Select(f => f.Food.Name).ToListAsync(ct),
            Portions = await db.FoodPortions.Where(p => p.UserId == id).OrderBy(p => p.Food.Name)
                .Select(p => new { Food = p.Food.Name, p.Name, p.Grams }).ToListAsync(ct),
            Meals = (await db.FoodIntakes.AsNoTracking().Include(f => f.Food).Where(f => f.UserId == id).OrderBy(f => f.RecordedAtUtc).ToListAsync(ct))
                .Select(f => new { f.RecordedAtUtc, Meal = f.MealType.ToString(), f.FoodName, f.QuantityGrams, f.Calories, f.ProteinGrams, f.CarbohydratesGrams, f.FatGrams }),
            Exercises = await db.Exercises.Where(e => e.UserId == id).OrderBy(e => e.Name)
                .Select(e => new { e.Name, e.Muscle, e.Equipment }).ToListAsync(ct),
            Routines = await db.Routines.Where(r => r.UserId == id).OrderBy(r => r.Name)
                .Select(r => new
                {
                    r.Name,
                    Exercises = r.Exercises.OrderBy(e => e.Order).Select(e => new
                    {
                        e.Exercise.Name,
                        Sets = e.Sets.OrderBy(s => s.Order).Select(s => new { Type = s.Type.ToString(), s.ToFailure, s.Reps, s.WeightKg }).ToList()
                    }).ToList()
                }).ToListAsync(ct),
            Workouts = await db.Workouts.Where(w => w.UserId == id).OrderBy(w => w.StartedAtUtc)
                .Select(w => new
                {
                    w.StartedAtUtc,
                    w.FinishedAtUtc,
                    Sets = w.Sets.OrderBy(s => s.Order).Select(s => new { Exercise = s.Exercise.Name, Type = s.Type.ToString(), s.ToFailure, s.Reps, s.WeightKg, s.IsPlanned }).ToList()
                }).ToListAsync(ct)
        });
    }
}
