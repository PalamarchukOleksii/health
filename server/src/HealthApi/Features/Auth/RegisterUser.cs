using System.ComponentModel.DataAnnotations;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class RegisterUser
{
    public record Request(
        [Required, EmailAddress] string Email,
        [Required, MinLength(8, ErrorMessage = "Password must be at least 8 characters.")] string Password);

    public static async Task<IResult> Handle(Request request, AppDbContext db, CancellationToken ct = default)
    {
        var email = User.NormalizeEmail(request.Email);

        var exists = await db.Users
            .AsNoTracking()
            .AnyAsync(u => u.Email == email, ct);

        if (exists)
        {
            return Results.Problem("An account with this email already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            PasswordHash = PasswordHasher.Hash(request.Password)
        };

        db.Users.Add(user);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Results.Problem("An account with this email already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        return Results.Created((string?)null, new { UserId = user.Id, Email = user.Email });
    }
}