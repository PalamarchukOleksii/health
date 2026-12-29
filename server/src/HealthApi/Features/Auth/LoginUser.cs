using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class LoginUser
{
    public record Request([Required] string Email, [Required] string Password);

    public static async Task<IResult> Handle(Request request, AppDbContext db, JwtTokenService tokens, CancellationToken ct = default)
    {
        var email = User.NormalizeEmail(request.Email);

        var user = await db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == email, ct);

        if (user is null || !PasswordHasher.Verify(request.Password, user.PasswordHash))
        {
            return Results.Unauthorized();
        }

        var token = tokens.CreateToken(user);
        return Results.Ok(new { AccessToken = token, TokenType = "Bearer", UserId = user.Id, Email = user.Email });
    }
}