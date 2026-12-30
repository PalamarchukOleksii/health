using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class RefreshSession
{
    public record Request([Required] string RefreshToken);

    public static async Task<IResult> Handle(Request request, AppDbContext db, JwtTokenService tokens, CancellationToken ct = default)
    {
        if (RefreshToken.Parse(request.RefreshToken) is not { } used)
            return Results.Unauthorized();

        var next = RefreshToken.Create(used.SessionId);

        var updated = await db.Sessions
            .Where(s => s.Id == used.SessionId && s.RefreshTokenHash == used.Hash && s.ExpiresAtUtc > DateTimeOffset.UtcNow)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(s => s.RefreshTokenHash, next.Hash)
                .SetProperty(s => s.ExpiresAtUtc, tokens.RefreshExpiresAt()), ct);

        if (updated == 0)
        {
            await db.Sessions
                .Where(s => s.Id == used.SessionId)
                .ExecuteDeleteAsync(ct);
            return Results.Unauthorized();
        }

        var user = await db.Sessions
            .Where(s => s.Id == used.SessionId)
            .Select(s => s.User)
            .FirstOrDefaultAsync(ct);

        return user is null
            ? Results.Unauthorized()
            : Results.Ok(new { AccessToken = tokens.CreateToken(user), RefreshToken = next.ToString() });
    }
}
