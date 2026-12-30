using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class RegisterUser
{
    public record Request(
        [Required, RegularExpression(@"\s*\S{3,50}\s*", ErrorMessage = "Username must be 3 to 50 characters without spaces.")] string Username,
        [Required, MinLength(8, ErrorMessage = "Password must be at least 8 characters.")] string Password);

    public static async Task<IResult> Handle(Request request, AppDbContext db, CancellationToken ct = default)
    {
        var username = User.NormalizeUsername(request.Username);

        var exists = await db.Users
            .AsNoTracking()
            .AnyAsync(u => u.Username == username, ct);

        if (exists)
        {
            return Results.Problem("This username is taken.", statusCode: StatusCodes.Status409Conflict);
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = username,
            PasswordHash = PasswordHasher.Hash(request.Password)
        };

        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Results.Problem("This username is taken.", statusCode: StatusCodes.Status409Conflict);
        }

        return Results.Created((string?)null, new { UserId = user.Id, Username = user.Username });
    }
}