namespace HealthApi.Common;

public record UserTimeZone(TimeZoneInfo Zone)
{
    // Lets endpoints take an IANA name such as "Europe/Kyiv" from the query string.
    public static bool TryParse(string? value, out UserTimeZone? result)
    {
        result = TimeZoneInfo.TryFindSystemTimeZoneById(value ?? "", out var zone) ? new UserTimeZone(zone) : null;
        return result is not null;
    }

    // The given number of days, ending with the date.
    public (DateTimeOffset StartUtc, DateTimeOffset EndUtc) Days(DateOnly? date, int days = 1)
    {
        var last = date ?? DateOf(DateTimeOffset.UtcNow);
        return (StartUtc(last.AddDays(1 - days)), StartUtc(last.AddDays(1)));
    }

    public DateOnly DateOf(DateTimeOffset time) => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(time, Zone).DateTime);

    private DateTimeOffset StartUtc(DateOnly day)
    {
        var midnight = day.ToDateTime(TimeOnly.MinValue);
        return new DateTimeOffset(midnight, Zone.GetUtcOffset(midnight)).ToUniversalTime();
    }
}
