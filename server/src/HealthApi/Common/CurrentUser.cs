using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace HealthApi.Common;

public record CurrentUser(Guid UserId)
{
    public static ValueTask<CurrentUser?> BindAsync(HttpContext ctx) =>
        ValueTask.FromResult(Guid.TryParse(ctx.User.FindFirstValue(JwtRegisteredClaimNames.Sub), out var id)
            ? new CurrentUser(id)
            : null);
}
