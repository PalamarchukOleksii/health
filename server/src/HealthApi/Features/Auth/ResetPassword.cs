using System.Security.Cryptography;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Models;
using Microsoft.EntityFrameworkCore;

namespace HealthApi.Features.Auth;

public static class ResetPassword
{
    public static async Task<string> Handle(string username, AppDbContext db)
    {
        var name = User.NormalizeUsername(username);
        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == name);

        if (user is null)
            return $"There is no user called {name}.";

        var password = RandomNumberGenerator.GetString("abcdefghjkmnpqrstuvwxyz23456789", 12);

        await using var transaction = await db.Database.BeginTransactionAsync();

        await db.Sessions.Where(s => s.UserId == user.Id).ExecuteDeleteAsync();
        user.PasswordHash = PasswordHasher.Hash(password);
        await db.SaveChangesAsync();

        await transaction.CommitAsync();

        return $"New password for {name}: {password}";
    }
}
