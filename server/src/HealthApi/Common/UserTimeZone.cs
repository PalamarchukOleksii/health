namespace HealthApi.Common;

public record UserTimeZone(TimeZoneInfo Zone)
{
    // Lets endpoints take an IANA name such as "Europe/Kyiv" from the query string.
    public static bool TryParse(string? value, out UserTimeZone? result)
    {
        result = TimeZoneInfo.TryFindSystemTimeZoneById(value ?? "", out var zone) ? new UserTimeZone(zone) : null;
        return result is not null;
    }

    public (DateTimeOffset StartUtc, DateTimeOffset EndUtc) Day(DateOnly? date)
    {
        var day = date ?? DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, Zone).DateTime);
        return (StartUtc(day), StartUtc(day.AddDays(1)));
    }

    private DateTimeOffset StartUtc(DateOnly day)
    {
        var midnight = day.ToDateTime(TimeOnly.MinValue);
        return new DateTimeOffset(midnight, Zone.GetUtcOffset(midnight)).ToUniversalTime();
    }
}
