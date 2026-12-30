using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class ChangePassword
{
    public record Request(
        [Required] string Password,
        [Required, MinLength(8, ErrorMessage = "Password must be at least 8 characters.")] string NewPassword);

    public static async Task<IResult> Handle(Request request, CurrentUser currentUser, AppDbContext db, JwtTokenService tokens, CancellationToken ct = default)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == currentUser.UserId, ct);

        if (user is null)
            return Results.Unauthorized();

        if (!PasswordHasher.Verify(request.Password, user.PasswordHash))
            return Results.Problem("Wrong password.", statusCode: StatusCodes.Status403Forbidden);

        await using var transaction = await db.Database.BeginTransactionAsync(ct);

        await db.Sessions.Where(s => s.UserId == user.Id).ExecuteDeleteAsync(ct);

        var refreshToken = RefreshToken.Create(Guid.NewGuid());
        user.PasswordHash = PasswordHasher.Hash(request.NewPassword);
        db.Sessions.Add(refreshToken.ToSession(user.Id, tokens.RefreshExpiresAt()));
        await db.SaveChangesAsync(ct);

        await transaction.CommitAsync(ct);

        return Results.Ok(new { AccessToken = tokens.CreateToken(user), RefreshToken = refreshToken.ToString() });
    }
}
