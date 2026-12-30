using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class LogoutUser
{
    public record Request([Required] string RefreshToken);

    public static async Task<IResult> Handle(Request request, AppDbContext db, CancellationToken ct = default)
    {
        if (RefreshToken.Parse(request.RefreshToken) is { } token)
        {
            await db.Sessions
                .Where(s => s.Id == token.SessionId)
                .ExecuteDeleteAsync(ct);
        }

        return Results.NoContent();
    }
}
