using System.Linq.Expressions;
using HealthApi.Common;

namespace HealthApi.Data.Models;

public class WaterIntake
{
    public Guid Id { get; set; }
    public int AmountMl { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;

    public static Expression<Func<WaterIntake, bool>> RecordedOn(DateOnly? date, UserTimeZone timeZone)
    {
        var (startUtc, endUtc) = timeZone.Day(date);
        return w => w.RecordedAtUtc >= startUtc && w.RecordedAtUtc < endUtc;
    }
}