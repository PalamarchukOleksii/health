using HealthApi.Enums;
using HealthApi.Handlers.Auth;
using HealthApi.Handlers.FoodIntakes;
using HealthApi.Handlers.FoodItems;
using HealthApi.Handlers.WaterIntakes;
using HealthApi.Middlewares;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace HealthApi;

public static class Routes
{
    public static void MapRoutes(this WebApplication app, string prefix = "")
    {
        var normalizedPrefix = string.IsNullOrWhiteSpace(prefix)
            ? string.Empty
            : "/" + prefix.Trim('/');

        var group = string.IsNullOrEmpty(normalizedPrefix)
            ? (IEndpointRouteBuilder)app
            : app.MapGroup(normalizedPrefix);

        group.MapHealthRoutes();
        group.MapWaterRoutes();
        group.MapFoodItemRoutes();
        group.MapFoodIntakeRoutes();
        group.MapAuthRoutes();
    }

    private static void MapHealthRoutes(this IEndpointRouteBuilder group)
    {
        group.MapGet("/health", async (HealthCheckService healthChecks, CancellationToken ct) =>
        {
            var report = await healthChecks.CheckHealthAsync(ct);
            var payload = new
            {
                status = report.Status.ToString(),
                entries = report.Entries.ToDictionary(
                    e => e.Key,
                    e => e.Value.Status.ToString())
            };

            return report.Status == HealthStatus.Healthy
                ? Results.Ok(payload)
                : Results.Json(payload, statusCode: StatusCodes.Status503ServiceUnavailable);
        })
        .WithTags("Health")
        .Produces(StatusCodes.Status200OK)
        .Produces(StatusCodes.Status503ServiceUnavailable);
    }

    private static void MapWaterRoutes(this IEndpointRouteBuilder group)
    {
        var water = group.MapGroup("/water")
            .WithTags("Water")
            .RequireAuthorization()
            .AddEndpointFilter<RequireCurrentUserFilter>();

        water.MapGet("", (HttpContext ctx, GetWaterIntakesHandler h, DateOnly? date, CancellationToken ct)
            => h.HandleAsync(date, ctx.GetUserId(), ct));
        water.MapGet("/{id:guid}", (HttpContext ctx, GetWaterIntakeHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
        water.MapGet("/total", (HttpContext ctx, GetTotalWaterIntakeHandler h, DateOnly? date, CancellationToken ct)
            => h.HandleAsync(date, ctx.GetUserId(), ct));
        water.MapPost("", (HttpContext ctx, TrackWaterIntakeHandler h, TrackWaterIntakeRequest req, CancellationToken ct)
            => h.HandleAsync(req, ctx.GetUserId(), ct));
        water.MapPut("/{id:guid}", (HttpContext ctx, UpdateWaterIntakeHandler h, Guid id, UpdateWaterIntakeRequest req, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), req, ct));
        water.MapDelete("/{id:guid}", (HttpContext ctx, DeleteWaterIntakeHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
    }

    private static void MapAuthRoutes(this IEndpointRouteBuilder group)
    {
        var auth = group.MapGroup("/auth")
            .WithTags("Auth");

        auth.MapPost("/register", (RegisterUserHandler h, RegisterUserRequest req, CancellationToken ct)
            => h.HandleAsync(req, ct));
        auth.MapPost("/login", (LoginUserHandler h, LoginUserRequest req, CancellationToken ct)
            => h.HandleAsync(req, ct));
    }

    private static void MapFoodItemRoutes(this IEndpointRouteBuilder group)
    {
        var foodItems = group.MapGroup("/food-items")
            .WithTags("Food Items")
            .RequireAuthorization()
            .AddEndpointFilter<RequireCurrentUserFilter>();

        foodItems.MapPost("", (HttpContext ctx, CreateFoodItemHandler h, CreateFoodItemRequest req, CancellationToken ct)
            => h.HandleAsync(req, ctx.GetUserId(), ct));
        foodItems.MapGet("", (HttpContext ctx, GetFoodItemsHandler h, CancellationToken ct)
            => h.HandleAsync(ctx.GetUserId(), ct));
        foodItems.MapGet("/{id:guid}", (HttpContext ctx, GetFoodItemHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
        foodItems.MapPut("/{id:guid}", (HttpContext ctx, UpdateFoodItemHandler h, Guid id, UpdateFoodItemRequest req, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), req, ct));
        foodItems.MapDelete("/{id:guid}", (HttpContext ctx, DeleteFoodItemHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
    }

    private static void MapFoodIntakeRoutes(this IEndpointRouteBuilder group)
    {
        var foodIntakes = group.MapGroup("/food-intakes")
            .WithTags("Food Intakes")
            .RequireAuthorization()
            .AddEndpointFilter<RequireCurrentUserFilter>();

        foodIntakes.MapGet("", (HttpContext ctx, GetFoodIntakesHandler h, DateOnly? date, MealType? mealType, CancellationToken ct)
            => h.HandleAsync(date, mealType, ctx.GetUserId(), ct));
        foodIntakes.MapGet("/{id:guid}", (HttpContext ctx, GetFoodIntakeHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
        foodIntakes.MapGet("/total", (HttpContext ctx, GetTotalFoodIntakeHandler h, DateOnly? date, MealType? mealType, CancellationToken ct)
            => h.HandleAsync(date, mealType, ctx.GetUserId(), ct));
        foodIntakes.MapPost("", (HttpContext ctx, TrackFoodIntakeHandler h, TrackFoodIntakeRequest req, CancellationToken ct)
            => h.HandleAsync(ctx.GetUserId(), req, ct));
        foodIntakes.MapPut("/{id:guid}", (HttpContext ctx, UpdateFoodIntakeHandler h, Guid id, UpdateFoodIntakeRequest req, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), req, ct));
        foodIntakes.MapDelete("/{id:guid}", (HttpContext ctx, DeleteFoodIntakeHandler h, Guid id, CancellationToken ct)
            => h.HandleAsync(id, ctx.GetUserId(), ct));
    }

    private static Guid GetUserId(this HttpContext context) =>
        context.Items[CurrentUserMiddleware.ItemKey] is Guid userId && userId != Guid.Empty
            ? userId
            : throw new InvalidOperationException("CurrentUserId missing from HttpContext.Items.");
}