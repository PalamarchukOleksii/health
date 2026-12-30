using System.Text;
using System.Threading.RateLimiting;
using HealthApi;
using HealthApi.Common;
using HealthApi.Data;
using HealthApi.Data.Seed;
using HealthApi.Features.Auth;
using HealthApi.Features.Foods;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddKeyPerFile("/secrets", optional: true);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
  ?? throw new InvalidOperationException("Missing ConnectionStrings:DefaultConnection.");

builder.Services.AddDbContext<AppDbContext>(options => options
  .UseNpgsql(connectionString)
  .UseSeeding((db, _) => DatabaseSeed.Run(db)));

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Jwt"));
builder.Services.AddSingleton<JwtTokenService>();
builder.Services.AddSingleton<LabelReader>();

var jwt = builder.Configuration.GetSection("Jwt").Get<JwtOptions>()
  ?? throw new InvalidOperationException("Missing Jwt configuration.");

if (jwt.Key is not { Length: >= 32 })
  throw new InvalidOperationException("Jwt:Key must be at least 32 characters.");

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
builder.Services.AddValidation();
builder.Services.AddProblemDetails();

builder.Services.AddRateLimiter(options =>
{
  options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
  options.AddPolicy("auth", ctx => RateLimitPartition.GetFixedWindowLimiter(
    ctx.Connection.RemoteIpAddress?.ToString() ?? "",
    _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
  options.AddPolicy("label", ctx => RateLimitPartition.GetFixedWindowLimiter(
    ctx.User.FindFirst("sub")?.Value ?? "",
    _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
});

builder.Services.AddOpenApi(options =>
{
  options.CreateSchemaReferenceId = json => json.Type.DeclaringType is { } feature
    ? feature.Name + json.Type.Name
    : OpenApiOptions.CreateDefaultSchemaReferenceId(json);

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

using (var scope = app.Services.CreateScope())
{
  var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
  db.Database.Migrate();

  if (args is ["reset-password", var username])
  {
    Console.WriteLine(await ResetPassword.Handle(username, db));
    return;
  }
}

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

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

app.MapRoutes("/api/v1");

app.Run();