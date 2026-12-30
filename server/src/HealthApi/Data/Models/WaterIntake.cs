using System.Linq.Expressions;
using HealthApi.Common;

namespace HealthApi.Data.Models;

public class WaterIntake
{
    public Guid Id { get; set; }
    public int AmountMl { get; set; }
    public required string Drink { get; set; }
    // How much of the drink counts as water.
    public int HydrationPercent { get; set; }
    public DateTimeOffset RecordedAtUtc { get; set; }

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;

    public static Expression<Func<WaterIntake, bool>> RecordedOn(DateOnly? date, UserTimeZone timeZone, int days = 1)
    {
        var (startUtc, endUtc) = timeZone.Days(date, days);
        return w => w.RecordedAtUtc >= startUtc && w.RecordedAtUtc < endUtc;
    }
}