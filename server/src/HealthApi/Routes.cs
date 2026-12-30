using HealthApi.Features.Auth;
using HealthApi.Features.BodyWeights;
using HealthApi.Features.Exercises;
using HealthApi.Features.FoodIntakes;
using HealthApi.Features.Foods;
using HealthApi.Features.Goals;
using HealthApi.Features.Recipes;
using HealthApi.Features.Routines;
using HealthApi.Features.Settings;
using HealthApi.Features.WaterIntakes;
using HealthApi.Features.Workouts;
using HealthApi.Features.WorkoutSets;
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
        authorized.MapFoodRoutes();
        authorized.MapRecipeRoutes();
        authorized.MapFoodIntakeRoutes();
        authorized.MapWaterRoutes();
        authorized.MapBodyWeightRoutes();
        authorized.MapExerciseRoutes();
        authorized.MapWorkoutRoutes();
        authorized.MapRoutineRoutes();
        authorized.MapGoalRoutes();
        authorized.MapSettingsRoutes();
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
            .WithTags("Auth")
            .RequireRateLimiting("auth");

        auth.MapPost("/register", RegisterUser.Handle);
        auth.MapPost("/login", LoginUser.Handle);
        auth.MapPut("/password", ChangePassword.Handle).RequireAuthorization();
        auth.MapGet("/export", ExportData.Handle).RequireAuthorization();
        auth.MapDelete("/account", DeleteAccount.Handle).RequireAuthorization();

        auth.MapPost("/refresh", RefreshSession.Handle).DisableRateLimiting();
        auth.MapPost("/logout", LogoutUser.Handle).DisableRateLimiting();
    }

    private static void MapFoodRoutes(this IEndpointRouteBuilder group)
    {
        var foods = group.MapGroup("/foods")
            .WithTags("Foods");

        foods.MapGet("", GetFoods.Handle);
        foods.MapGet("/{id:guid}", GetFood.Handle);
        foods.MapPost("", CreateFood.Handle);
        foods.MapPost("/label", ScanLabel.Handle).RequireRateLimiting("label");
        foods.MapPut("/{id:guid}", UpdateFood.Handle);
        foods.MapDelete("/{id:guid}", DeleteFood.Handle);
        foods.MapPut("/{id:guid}/favorite", AddFavoriteFood.Handle);
        foods.MapDelete("/{id:guid}/favorite", RemoveFavoriteFood.Handle);
        foods.MapPut("/{id:guid}/portions", SetFoodPortions.Handle);
    }

    private static void MapRecipeRoutes(this IEndpointRouteBuilder group)
    {
        var recipes = group.MapGroup("/recipes")
            .WithTags("Recipes");

        recipes.MapGet("/{id:guid}", GetRecipe.Handle);
        recipes.MapPost("", CreateRecipe.Handle);
        recipes.MapPut("/{id:guid}", UpdateRecipe.Handle);
    }

    private static void MapFoodIntakeRoutes(this IEndpointRouteBuilder group)
    {
        var foodIntakes = group.MapGroup("/food-intakes")
            .WithTags("Food Intakes");

        foodIntakes.MapGet("", GetFoodIntakes.Handle);
        foodIntakes.MapGet("/total", GetTotalFoodIntake.Handle);
        foodIntakes.MapGet("/daily", GetDailyFoodIntake.Handle);
        foodIntakes.MapGet("/{id:guid}", GetFoodIntake.Handle);
        foodIntakes.MapPost("", TrackFoodIntake.Handle);
        foodIntakes.MapPost("/quick", TrackQuickFoodIntake.Handle);
        foodIntakes.MapPost("/copy", CopyFoodIntakes.Handle);
        foodIntakes.MapPut("/quick/{id:guid}", UpdateQuickFoodIntake.Handle);
        foodIntakes.MapPut("/{id:guid}", UpdateFoodIntake.Handle);
        foodIntakes.MapDelete("/{id:guid}", DeleteFoodIntake.Handle);
    }

    private static void MapWaterRoutes(this IEndpointRouteBuilder group)
    {
        var water = group.MapGroup("/water")
            .WithTags("Water");

        water.MapGet("", GetWaterIntakes.Handle);
        water.MapGet("/total", GetTotalWaterIntake.Handle);
        water.MapGet("/daily", GetDailyWaterIntake.Handle);
        water.MapGet("/{id:guid}", GetWaterIntake.Handle);
        water.MapPost("", TrackWaterIntake.Handle);
        water.MapPut("/{id:guid}", UpdateWaterIntake.Handle);
        water.MapDelete("/{id:guid}", DeleteWaterIntake.Handle);
    }

    private static void MapBodyWeightRoutes(this IEndpointRouteBuilder group)
    {
        var bodyWeights = group.MapGroup("/body-weights")
            .WithTags("Body Weights");

        bodyWeights.MapGet("", GetBodyWeights.Handle);
        bodyWeights.MapPost("", TrackBodyWeight.Handle);
        bodyWeights.MapPut("/{id:guid}", UpdateBodyWeight.Handle);
        bodyWeights.MapDelete("/{id:guid}", DeleteBodyWeight.Handle);
    }

    private static void MapExerciseRoutes(this IEndpointRouteBuilder group)
    {
        var exercises = group.MapGroup("/exercises")
            .WithTags("Exercises");

        exercises.MapGet("", GetExercises.Handle);
        exercises.MapGet("/progress", GetExerciseProgress.Handle);
        exercises.MapPost("", CreateExercise.Handle);
        exercises.MapDelete("/{id:guid}", DeleteExercise.Handle);
    }

    private static void MapRoutineRoutes(this IEndpointRouteBuilder group)
    {
        var routines = group.MapGroup("/routines")
            .WithTags("Routines");

        routines.MapGet("", GetRoutines.Handle);
        routines.MapPost("", CreateRoutine.Handle);
        routines.MapPut("/{id:guid}", UpdateRoutine.Handle);
        routines.MapDelete("/{id:guid}", DeleteRoutine.Handle);
    }

    private static void MapGoalRoutes(this IEndpointRouteBuilder group)
    {
        var goals = group.MapGroup("/goals")
            .WithTags("Goals");

        goals.MapGet("", GetGoals.Handle);
        goals.MapPut("", SetGoals.Handle);
    }

    private static void MapSettingsRoutes(this IEndpointRouteBuilder group)
    {
        var settings = group.MapGroup("/settings")
            .WithTags("Settings");

        settings.MapGet("", GetSettings.Handle);
        settings.MapPut("", SetSettings.Handle);
    }

    private static void MapWorkoutRoutes(this IEndpointRouteBuilder group)
    {
        var workouts = group.MapGroup("/workouts")
            .WithTags("Workouts");

        workouts.MapGet("", GetWorkouts.Handle);
        workouts.MapGet("/total", GetTotalWorkouts.Handle);
        workouts.MapGet("/muscles", GetMuscleSets.Handle);
        workouts.MapGet("/{id:guid}", GetWorkout.Handle);
        workouts.MapPost("", StartWorkout.Handle);
        workouts.MapPost("/{id:guid}/finish", FinishWorkout.Handle);
        workouts.MapDelete("/{id:guid}", DeleteWorkout.Handle);

        workouts.MapGet("/{workoutId:guid}/exercises/{exerciseId:guid}/previous-sets", GetPreviousSets.Handle);
        workouts.MapPost("/{workoutId:guid}/sets", AddWorkoutSet.Handle);
        workouts.MapPut("/{workoutId:guid}/sets/{id:guid}", UpdateWorkoutSet.Handle);
        workouts.MapDelete("/{workoutId:guid}/sets/{id:guid}", DeleteWorkoutSet.Handle);
    }
}