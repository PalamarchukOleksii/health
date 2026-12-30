using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;
using HealthApi.Data.Models;

namespace HealthApi.Common;

public record RefreshToken(Guid SessionId, string Secret)
{
    public string Hash => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(Secret)));

    public static RefreshToken Create(Guid sessionId) =>
        new(sessionId, Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32)));

    public static RefreshToken? Parse(string token) =>
        token.Split('.') is [var id, var secret] && Guid.TryParse(id, out var sessionId) ? new RefreshToken(sessionId, secret) : null;

    public UserSession ToSession(Guid userId, DateTimeOffset expiresAtUtc) =>
        new() { Id = SessionId, UserId = userId, RefreshTokenHash = Hash, ExpiresAtUtc = expiresAtUtc };

    public override string ToString() => $"{SessionId}.{Secret}";
}
