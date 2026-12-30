using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Data.Seed;

public static class DatabaseSeed
{
    public static void Run(DbContext db)
    {
        if (!db.Set<Food>().Any(f => f.UserId == null))
            db.AddRange(FoodSeed.Create());

        if (!db.Set<Exercise>().Any(e => e.UserId == null))
            db.AddRange(ExerciseSeed.Create());

        db.SaveChanges();
    }
}
