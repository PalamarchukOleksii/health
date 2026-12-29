using System.Linq.Expressions;

namespace HealthApi.Data.Models;

public class WaterIntake
{
    public Guid Id { get; set; }
    public int AmountMl { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;

    public static Expression<Func<WaterIntake, bool>> RecordedOn(DateOnly date)
    {
        var startUtc = new DateTimeOffset(date.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var endUtc = startUtc.AddDays(1);
        return w => w.RecordedAtUtc >= startUtc && w.RecordedAtUtc < endUtc;
    }
}