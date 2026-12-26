using HealthApi.Data;
using HealthApi.Models;
using HealthApi.Services;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Handlers.Auth;

public record RegisterUserRequest(string Email, string Password);

public class RegisterUserHandler(AppDbContext db)
{
    public async Task<IResult> HandleAsync(RegisterUserRequest request, CancellationToken ct = default)
    {
        var email = (request.Email ?? string.Empty).Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@'))
        {
            return Results.BadRequest("A valid email address is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 8)
        {
            return Results.BadRequest("Password must be at least 8 characters.");
        }

        var exists = await db.Users
            .AsNoTracking()
            .AnyAsync(u => u.Email == email, ct);

        if (exists)
        {
            return Results.Conflict("An account with this email already exists.");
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
            return Results.Conflict("An account with this email already exists.");
        }

        return Results.Created($"/api/v1/users/{user.Id}", new { UserId = user.Id, Email = user.Email });
    }
}