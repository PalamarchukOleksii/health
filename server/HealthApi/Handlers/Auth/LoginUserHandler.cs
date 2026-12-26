using HealthApi.Data;
using HealthApi.Services;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.Auth;

public record LoginUserRequest(string Email, string Password);

public class LoginUserHandler(AppDbContext db, JwtTokenService tokens)
{
    public async Task<IResult> HandleAsync(LoginUserRequest request, CancellationToken ct = default)
    {
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(request.Password))
        {
            return Results.Unauthorized();
        }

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