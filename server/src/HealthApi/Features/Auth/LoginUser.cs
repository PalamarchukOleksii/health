using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class LoginUser
{
    public record Request([Required] string Username, [Required] string Password);

    public static async Task<IResult> Handle(Request request, AppDbContext db, JwtTokenService tokens, CancellationToken ct = default)
    {
        var username = User.NormalizeUsername(request.Username);

        var user = await db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Username == username, ct);

        if (user is null || !PasswordHasher.Verify(request.Password, user.PasswordHash))
        {
            return Results.Unauthorized();
        }

        await db.Sessions
            .Where(s => s.UserId == user.Id && s.ExpiresAtUtc < DateTimeOffset.UtcNow)
            .ExecuteDeleteAsync(ct);

        var refreshToken = RefreshToken.Create(Guid.NewGuid());
        db.Sessions.Add(new UserSession
        {
            Id = refreshToken.SessionId,
            UserId = user.Id,
            RefreshTokenHash = refreshToken.Hash,
            ExpiresAtUtc = tokens.RefreshExpiresAt()
        });
        await db.SaveChangesAsync(ct);

        return Results.Ok(new
        {
            AccessToken = tokens.CreateToken(user),
            RefreshToken = refreshToken.ToString(),
            TokenType = "Bearer",
            UserId = user.Id,
            Username = user.Username
        });
    }
}