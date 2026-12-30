using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

namespace HealthApi.Common;

public record RefreshToken(Guid SessionId, string Secret)
{
    public string Hash => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(Secret)));

    public static RefreshToken Create(Guid sessionId) =>
        new(sessionId, Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32)));

    public static RefreshToken? Parse(string token) =>
        token.Split('.') is [var id, var secret] && Guid.TryParse(id, out var sessionId) ? new RefreshToken(sessionId, secret) : null;

    public override string ToString() => $"{SessionId}.{Secret}";
}
