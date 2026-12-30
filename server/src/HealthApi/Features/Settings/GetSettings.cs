using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Settings;

public static class GetSettings
{
    public static async Task<IResult> Handle(CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        var settings = await db.UserSettings
            .AsNoTracking()
            .Where(s => s.UserId == user.UserId)
            .Select(s => new { s.QuickWaterMl, s.SwipeActions, s.SwipeLeftDeletes, s.Theme, s.Widgets })
            .FirstOrDefaultAsync(ct);

        return settings is null ? Results.NoContent() : Results.Ok(settings);
    }
}
