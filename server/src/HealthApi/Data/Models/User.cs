namespace HealthApi.Data.Models;

public class User
{
    public Guid Id { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }

    public virtual ICollection<WaterIntake> WaterIntakes { get; set; } = [];
    public virtual ICollection<FoodIntake> FoodIntakes { get; set; } = [];
    public virtual ICollection<FoodItem> FoodItems { get; set; } = [];

    public static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
