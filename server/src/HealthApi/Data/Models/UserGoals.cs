namespace HealthApi.Data.Models;

// Counts from its start date until the next one starts.
public class UserGoals
{
    public Guid UserId { get; set; }
    public DateOnly StartDate { get; set; }
    public int? WaterMl { get; set; }
    public int? ProteinGrams { get; set; }
    public int? CarbohydratesGrams { get; set; }
    public int? FatGrams { get; set; }
    public decimal? WeightKg { get; set; }

    public virtual User User { get; set; } = null!;
}
