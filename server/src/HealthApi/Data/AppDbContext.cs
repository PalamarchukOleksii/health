using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<UserSession> Sessions => Set<UserSession>();
    public DbSet<WaterIntake> WaterIntakes => Set<WaterIntake>();
    public DbSet<BodyWeight> BodyWeights => Set<BodyWeight>();
    public DbSet<FoodIntake> FoodIntakes => Set<FoodIntake>();
    public DbSet<Food> Foods => Set<Food>();
    public DbSet<FavoriteFood> FavoriteFoods => Set<FavoriteFood>();
    public DbSet<FoodPortion> FoodPortions => Set<FoodPortion>();
    public DbSet<RecipeIngredient> RecipeIngredients => Set<RecipeIngredient>();
    public DbSet<Exercise> Exercises => Set<Exercise>();
    public DbSet<Workout> Workouts => Set<Workout>();
    public DbSet<WorkoutSet> WorkoutSets => Set<WorkoutSet>();
    public DbSet<Routine> Routines => Set<Routine>();
    public DbSet<RoutineExercise> RoutineExercises => Set<RoutineExercise>();
    public DbSet<RoutineSet> RoutineSets => Set<RoutineSet>();
    public DbSet<UserGoals> Goals => Set<UserGoals>();
    public DbSet<UserSettings> UserSettings => Set<UserSettings>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();

        modelBuilder.Entity<UserGoals>()
            .HasKey(g => new { g.UserId, g.StartDate });

        modelBuilder.Entity<UserGoals>()
            .HasOne(g => g.User)
            .WithMany()
            .HasForeignKey(g => g.UserId);

        modelBuilder.Entity<UserSettings>()
            .HasKey(s => s.UserId);

        modelBuilder.Entity<UserSettings>()
            .HasOne(s => s.User)
            .WithOne()
            .HasForeignKey<UserSettings>(s => s.UserId);

        modelBuilder.Entity<UserSettings>()
            .ComplexCollection(s => s.Widgets, widgets => widgets.ToJson());

        modelBuilder.Entity<Food>()
            .HasIndex(f => new { f.UserId, f.Barcode })
            .IsUnique();

        modelBuilder.Entity<FavoriteFood>()
            .HasKey(f => new { f.UserId, f.FoodId });

        modelBuilder.Entity<FoodPortion>()
            .HasKey(p => new { p.UserId, p.FoodId, p.Name });

        modelBuilder.Entity<RecipeIngredient>()
            .HasKey(i => new { i.RecipeId, i.FoodId });

        modelBuilder.Entity<RecipeIngredient>()
            .HasOne(i => i.Recipe)
            .WithMany(f => f.Ingredients)
            .HasForeignKey(i => i.RecipeId);

        modelBuilder.Entity<RecipeIngredient>()
            .HasOne(i => i.Food)
            .WithMany()
            .HasForeignKey(i => i.FoodId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<FoodIntake>()
            .HasOne(f => f.Food)
            .WithMany(f => f.FoodIntakes)
            .HasForeignKey(f => f.FoodId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<RoutineExercise>()
            .HasKey(e => new { e.RoutineId, e.ExerciseId });

        modelBuilder.Entity<RoutineSet>()
            .HasOne(s => s.RoutineExercise)
            .WithMany(e => e.Sets)
            .HasForeignKey(s => new { s.RoutineId, s.ExerciseId });

        modelBuilder.Entity<WorkoutSet>()
            .HasOne(s => s.Exercise)
            .WithMany()
            .HasForeignKey(s => s.ExerciseId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}