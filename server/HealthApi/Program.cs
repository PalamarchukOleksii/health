using System.Text;
using HealthApi;
using HealthApi.Data;
using HealthApi.Handlers.Auth;
using HealthApi.Handlers.FoodIntakes;
using HealthApi.Handlers.FoodItems;
using HealthApi.Handlers.WaterIntakes;
using HealthApi.Middlewares;
using HealthApi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
  ?? throw new InvalidOperationException("Missing ConnectionStrings:DefaultConnection.");

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Jwt"));
builder.Services.AddSingleton<JwtTokenService>();

var jwt = builder.Configuration.GetSection("Jwt").Get<JwtOptions>()
  ?? throw new InvalidOperationException("Missing Jwt configuration.");

builder.Services
  .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
  .AddJwtBearer(options =>
  {
    options.MapInboundClaims = false;
    options.TokenValidationParameters = new TokenValidationParameters
    {
      ValidateIssuer = true,
      ValidIssuer = jwt.Issuer,
      ValidateAudience = true,
      ValidAudience = jwt.Audience,
      ValidateIssuerSigningKey = true,
      IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
      ValidateLifetime = true,
      ClockSkew = TimeSpan.FromSeconds(30)
    };
  });

builder.Services.AddAuthorization();

builder.Services.AddScoped<GetWaterIntakesHandler>();
builder.Services.AddScoped<GetWaterIntakeHandler>();
builder.Services.AddScoped<DeleteWaterIntakeHandler>();
builder.Services.AddScoped<GetTotalWaterIntakeHandler>();
builder.Services.AddScoped<TrackWaterIntakeHandler>();
builder.Services.AddScoped<UpdateWaterIntakeHandler>();
builder.Services.AddScoped<GetFoodIntakesHandler>();
builder.Services.AddScoped<GetFoodIntakeHandler>();
builder.Services.AddScoped<DeleteFoodIntakeHandler>();
builder.Services.AddScoped<GetTotalFoodIntakeHandler>();
builder.Services.AddScoped<TrackFoodIntakeHandler>();
builder.Services.AddScoped<UpdateFoodIntakeHandler>();
builder.Services.AddScoped<GetFoodItemsHandler>();
builder.Services.AddScoped<GetFoodItemHandler>();
builder.Services.AddScoped<CreateFoodItemHandler>();
builder.Services.AddScoped<UpdateFoodItemHandler>();
builder.Services.AddScoped<DeleteFoodItemHandler>();
builder.Services.AddScoped<RegisterUserHandler>();
builder.Services.AddScoped<LoginUserHandler>();

builder.Services.AddOpenApi(options =>
{
  options.AddDocumentTransformer((document, context, ct) =>
  {
    document.Components ??= new OpenApiComponents();
    document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
    document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
    {
      Type = SecuritySchemeType.Http,
      Scheme = "bearer",
      BearerFormat = "JWT",
      Description = "Paste your JWT access token (no 'Bearer ' prefix needed)."
    };

    var schemeRef = new OpenApiSecuritySchemeReference("Bearer", document);
    document.Security ??= [];
    document.Security.Add(new OpenApiSecurityRequirement
    {
      [schemeRef] = []
    });

    return Task.CompletedTask;
  });
});

builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>(
        name: "postgres",
        failureStatus: HealthStatus.Unhealthy,
        tags: ["db", "ready"]);

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
  app.MapOpenApi();
  app.UseSwaggerUI(options =>
      {
        options.SwaggerEndpoint("/openapi/v1.json", "HealthApi v1");
        options.RoutePrefix = "docs";
        options.DocumentTitle = "HealthApi Swagger";
        options.EnableTryItOutByDefault();
        options.DisplayRequestDuration();
        options.EnablePersistAuthorization();
      });
}

app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<CurrentUserMiddleware>();

app.MapRoutes("/api/v1");

app.Run();