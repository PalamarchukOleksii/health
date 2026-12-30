namespace HealthApi.Data.Models;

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
