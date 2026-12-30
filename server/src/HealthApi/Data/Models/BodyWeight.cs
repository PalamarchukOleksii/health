namespace HealthApi.Data.Models;

public class BodyWeight
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public decimal WeightKg { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public virtual User User { get; set; } = null!;
}
