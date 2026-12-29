namespace HealthApi.Data.Models;

// A user without goals has no row, a goal that is not set is null.
public class DailyGoals
{
    public Guid UserId { get; set; }
    public int? WaterMl { get; set; }
    public int? ProteinGrams { get; set; }
    public int? CarbohydratesGrams { get; set; }
    public int? FatGrams { get; set; }

    public virtual User User { get; set; } = null!;
}
