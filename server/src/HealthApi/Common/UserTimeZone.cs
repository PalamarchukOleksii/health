namespace HealthApi.Common;

public record UserTimeZone(TimeZoneInfo Zone)
{
    // Lets endpoints take an IANA name such as "Europe/Kyiv" from the query string.
    public static bool TryParse(string? value, out UserTimeZone? result)
    {
        result = TimeZoneInfo.TryFindSystemTimeZoneById(value ?? "", out var zone) ? new UserTimeZone(zone) : null;
        return result is not null;
    }

    public (DateTimeOffset StartUtc, DateTimeOffset EndUtc) Days(DateOnly? date, int days = 1)
    {
        var last = date ?? DateOf(DateTimeOffset.UtcNow);
        return (StartUtc(last.AddDays(1 - days)), StartUtc(last.AddDays(1)));
    }

    public DateOnly DateOf(DateTimeOffset time) => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(time, Zone).DateTime);

    public DateTimeOffset MoveTo(DateOnly day, DateTimeOffset time) =>
        ToUtc(day, TimeOnly.FromDateTime(TimeZoneInfo.ConvertTime(time, Zone).DateTime));

    private DateTimeOffset StartUtc(DateOnly day) => ToUtc(day, TimeOnly.MinValue);

    private DateTimeOffset ToUtc(DateOnly day, TimeOnly time)
    {
        var local = day.ToDateTime(time);
        return new DateTimeOffset(local, Zone.GetUtcOffset(local)).ToUniversalTime();
    }
}
