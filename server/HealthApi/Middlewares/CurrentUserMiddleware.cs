using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace HealthApi.Middlewares;

public record CurrentUser(Guid UserId);

public class CurrentUserMiddleware(RequestDelegate next)
{
    public const string ItemKey = "CurrentUserId";

    public async Task InvokeAsync(HttpContext context)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var raw = context.User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? context.User.FindFirstValue(JwtRegisteredClaimNames.Sub);

            if (Guid.TryParse(raw, out var userId) && userId != Guid.Empty)
            {
                context.Items[ItemKey] = userId;
            }
        }

        await next(context);
    }
}

public class RequireCurrentUserFilter : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        if (context.HttpContext.Items.TryGetValue(CurrentUserMiddleware.ItemKey, out var value)
            && value is Guid userId
            && userId != Guid.Empty)
        {
            return await next(context);
        }

        return Results.Unauthorized();
    }
}