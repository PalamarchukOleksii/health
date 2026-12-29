using HealthApi.Features.Auth;
using HealthApi.Features.FoodIntakes;
using HealthApi.Features.FoodItems;
using HealthApi.Features.WaterIntakes;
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
        group.MapAuthRoutes();

        var authorized = group.MapGroup("").RequireAuthorization();
        authorized.MapFoodItemRoutes();
        authorized.MapFoodIntakeRoutes();
        authorized.MapWaterRoutes();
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

    private static void MapAuthRoutes(this IEndpointRouteBuilder group)
    {
        var auth = group.MapGroup("/auth")
            .WithTags("Auth");

        auth.MapPost("/register", RegisterUser.Handle);
        auth.MapPost("/login", LoginUser.Handle);
    }

    private static void MapFoodItemRoutes(this IEndpointRouteBuilder group)
    {
        var foodItems = group.MapGroup("/food-items")
            .WithTags("Food Items");

        foodItems.MapGet("", GetFoodItems.Handle);
        foodItems.MapGet("/{id:guid}", GetFoodItem.Handle);
        foodItems.MapPost("", CreateFoodItem.Handle);
        foodItems.MapPut("/{id:guid}", UpdateFoodItem.Handle);
        foodItems.MapDelete("/{id:guid}", DeleteFoodItem.Handle);
    }

    private static void MapFoodIntakeRoutes(this IEndpointRouteBuilder group)
    {
        var foodIntakes = group.MapGroup("/food-intakes")
            .WithTags("Food Intakes");

        foodIntakes.MapGet("", GetFoodIntakes.Handle);
        foodIntakes.MapGet("/total", GetTotalFoodIntake.Handle);
        foodIntakes.MapGet("/{id:guid}", GetFoodIntake.Handle);
        foodIntakes.MapPost("", TrackFoodIntake.Handle);
        foodIntakes.MapPut("/{id:guid}", UpdateFoodIntake.Handle);
        foodIntakes.MapDelete("/{id:guid}", DeleteFoodIntake.Handle);
    }

    private static void MapWaterRoutes(this IEndpointRouteBuilder group)
    {
        var water = group.MapGroup("/water")
            .WithTags("Water");

        water.MapGet("", GetWaterIntakes.Handle);
        water.MapGet("/total", GetTotalWaterIntake.Handle);
        water.MapGet("/{id:guid}", GetWaterIntake.Handle);
        water.MapPost("", TrackWaterIntake.Handle);
        water.MapPut("/{id:guid}", UpdateWaterIntake.Handle);
        water.MapDelete("/{id:guid}", DeleteWaterIntake.Handle);
    }
}