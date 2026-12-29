using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<WaterIntake> WaterIntakes => Set<WaterIntake>();
    public DbSet<FoodIntake> FoodIntakes => Set<FoodIntake>();
    public DbSet<FoodItem> FoodItems => Set<FoodItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<FoodIntake>()
            .HasOne(f => f.FoodItem)
            .WithMany(f => f.FoodIntakes)
            .HasForeignKey(f => f.FoodItemId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}