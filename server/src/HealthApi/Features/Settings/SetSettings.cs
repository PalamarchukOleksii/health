using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Settings;

public static class SetSettings
{
    public record Request(
        [Required] int[] QuickWaterMl,
        bool SwipeActions,
        bool SwipeLeftDeletes,
        [Required] List<GlanceWidget> Widgets,
        [Required, RegularExpression("^(system|light|dark)$", ErrorMessage = "Unknown theme.")] string Theme = "system");

    public static async Task<IResult> Handle(Request request, CurrentUser user, AppDbContext db, CancellationToken ct = default)
    {
        if (request.QuickWaterMl.Any(ml => ml < 1))
            return Results.Problem("Quick water amounts must be greater than zero.", statusCode: StatusCodes.Status400BadRequest);

        var updated = await db.UserSettings
            .Where(s => s.UserId == user.UserId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(s => s.QuickWaterMl, request.QuickWaterMl)
                .SetProperty(s => s.SwipeActions, request.SwipeActions)
                .SetProperty(s => s.SwipeLeftDeletes, request.SwipeLeftDeletes)
                .SetProperty(s => s.Theme, request.Theme)
                .SetProperty(s => s.Widgets, request.Widgets), ct);

        if (updated == 0)
        {
            db.UserSettings.Add(new UserSettings
            {
                UserId = user.UserId,
                QuickWaterMl = request.QuickWaterMl,
                SwipeActions = request.SwipeActions,
                SwipeLeftDeletes = request.SwipeLeftDeletes,
                Theme = request.Theme,
                Widgets = request.Widgets
            });
            await db.SaveChangesAsync(ct);
        }

        return Results.NoContent();
    }
}
