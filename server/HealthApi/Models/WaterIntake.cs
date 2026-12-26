namespace HealthApi.Models;

public class WaterIntake
{
    public Guid Id { get; set; }
    public int AmountMl { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;
}