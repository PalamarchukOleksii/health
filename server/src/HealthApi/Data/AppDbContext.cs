using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<WaterIntake> WaterIntakes => Set<WaterIntake>();
    public DbSet<FoodIntake> FoodIntakes => Set<FoodIntake>();
    public DbSet<Food> Foods => Set<Food>();
    public DbSet<Exercise> Exercises => Set<Exercise>();
    public DbSet<Workout> Workouts => Set<Workout>();
    public DbSet<WorkoutSet> WorkoutSets => Set<WorkoutSet>();
    public DbSet<DailyGoals> DailyGoals => Set<DailyGoals>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<DailyGoals>()
            .HasKey(g => g.UserId);

        modelBuilder.Entity<DailyGoals>()
            .HasOne(g => g.User)
            .WithOne()
            .HasForeignKey<DailyGoals>(g => g.UserId);

        modelBuilder.Entity<Food>()
            .HasIndex(f => new { f.UserId, f.Barcode })
            .IsUnique();

        modelBuilder.Entity<FoodIntake>()
            .HasOne(f => f.Food)
            .WithMany(f => f.FoodIntakes)
            .HasForeignKey(f => f.FoodId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<WorkoutSet>()
            .HasOne(s => s.Exercise)
            .WithMany()
            .HasForeignKey(s => s.ExerciseId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}