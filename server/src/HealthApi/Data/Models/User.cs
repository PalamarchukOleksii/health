namespace HealthApi.Data.Models;

public class User
{
    public Guid Id { get; set; }
    public required string Username { get; set; }
    public required string PasswordHash { get; set; }

    public virtual ICollection<WaterIntake> WaterIntakes { get; set; } = [];
    public virtual ICollection<FoodIntake> FoodIntakes { get; set; } = [];
    public virtual ICollection<Food> Foods { get; set; } = [];

    public static string NormalizeUsername(string username) => username.Trim().ToLowerInvariant();
}
