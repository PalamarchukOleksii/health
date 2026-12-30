namespace HealthApi.Data.Models;

public class UserSession
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public required string RefreshTokenHash { get; set; }
    public DateTimeOffset ExpiresAtUtc { get; set; }

    public virtual User User { get; set; } = null!;
}
