using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230121540_Init : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Username = table.Column<string>(type: "text", nullable: false),
                PasswordHash = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Users", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "BodyWeights",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                WeightKg = table.Column<decimal>(type: "numeric", nullable: false),
                RecordedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_BodyWeights", x => x.Id);
                table.ForeignKey(
                    name: "FK_BodyWeights_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Exercises",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: true),
                Name = table.Column<string>(type: "text", nullable: false),
                Muscle = table.Column<string>(type: "text", nullable: false),
                Equipment = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Exercises", x => x.Id);
                table.ForeignKey(
                    name: "FK_Exercises_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id");
            });

        migrationBuilder.CreateTable(
            name: "Foods",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: true),
                Name = table.Column<string>(type: "text", nullable: false),
                Barcode = table.Column<string>(type: "text", nullable: true),
                ProteinGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false),
                CarbohydratesGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false),
                FatGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false),
                AlcoholGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Foods", x => x.Id);
                table.ForeignKey(
                    name: "FK_Foods_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id");
            });

        migrationBuilder.CreateTable(
            name: "Goals",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                StartDate = table.Column<DateOnly>(type: "date", nullable: false),
                WaterMl = table.Column<int>(type: "integer", nullable: true),
                ProteinGrams = table.Column<int>(type: "integer", nullable: true),
                CarbohydratesGrams = table.Column<int>(type: "integer", nullable: true),
                FatGrams = table.Column<int>(type: "integer", nullable: true),
                WeightKg = table.Column<decimal>(type: "numeric", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Goals", x => new { x.UserId, x.StartDate });
                table.ForeignKey(
                    name: "FK_Goals_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Routines",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Routines", x => x.Id);
                table.ForeignKey(
                    name: "FK_Routines_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Sessions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                RefreshTokenHash = table.Column<string>(type: "text", nullable: false),
                ExpiresAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Sessions", x => x.Id);
                table.ForeignKey(
                    name: "FK_Sessions_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "UserSettings",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                QuickWaterMl = table.Column<int[]>(type: "integer[]", nullable: false),
                SwipeActions = table.Column<bool>(type: "boolean", nullable: false),
                SwipeLeftDeletes = table.Column<bool>(type: "boolean", nullable: false),
                Theme = table.Column<string>(type: "text", nullable: false),
                Widgets = table.Column<string>(type: "jsonb", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_UserSettings", x => x.UserId);
                table.ForeignKey(
                    name: "FK_UserSettings_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "WaterIntakes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                AmountMl = table.Column<int>(type: "integer", nullable: false),
                Drink = table.Column<string>(type: "text", nullable: false),
                HydrationPercent = table.Column<int>(type: "integer", nullable: false),
                RecordedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_WaterIntakes", x => x.Id);
                table.ForeignKey(
                    name: "FK_WaterIntakes_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "Workouts",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                StartedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                FinishedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Workouts", x => x.Id);
                table.ForeignKey(
                    name: "FK_Workouts_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "FavoriteFoods",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodId = table.Column<Guid>(type: "uuid", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FavoriteFoods", x => new { x.UserId, x.FoodId });
                table.ForeignKey(
                    name: "FK_FavoriteFoods_Foods_FoodId",
                    column: x => x.FoodId,
                    principalTable: "Foods",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_FavoriteFoods_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "FoodIntakes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodId = table.Column<Guid>(type: "uuid", nullable: true),
                QuantityGrams = table.Column<int>(type: "integer", nullable: false),
                MealType = table.Column<int>(type: "integer", nullable: false),
                RecordedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                QuickName = table.Column<string>(type: "text", nullable: true),
                QuickProteinGrams = table.Column<decimal>(type: "numeric", nullable: false),
                QuickCarbohydratesGrams = table.Column<decimal>(type: "numeric", nullable: false),
                QuickFatGrams = table.Column<decimal>(type: "numeric", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FoodIntakes", x => x.Id);
                table.ForeignKey(
                    name: "FK_FoodIntakes_Foods_FoodId",
                    column: x => x.FoodId,
                    principalTable: "Foods",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_FoodIntakes_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "FoodPortions",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodId = table.Column<Guid>(type: "uuid", nullable: false),
                Name = table.Column<string>(type: "text", nullable: false),
                Grams = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FoodPortions", x => new { x.UserId, x.FoodId, x.Name });
                table.ForeignKey(
                    name: "FK_FoodPortions_Foods_FoodId",
                    column: x => x.FoodId,
                    principalTable: "Foods",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_FoodPortions_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "RecipeIngredients",
            columns: table => new
            {
                RecipeId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodId = table.Column<Guid>(type: "uuid", nullable: false),
                QuantityGrams = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_RecipeIngredients", x => new { x.RecipeId, x.FoodId });
                table.ForeignKey(
                    name: "FK_RecipeIngredients_Foods_FoodId",
                    column: x => x.FoodId,
                    principalTable: "Foods",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_RecipeIngredients_Foods_RecipeId",
                    column: x => x.RecipeId,
                    principalTable: "Foods",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "RoutineExercises",
            columns: table => new
            {
                RoutineId = table.Column<Guid>(type: "uuid", nullable: false),
                ExerciseId = table.Column<Guid>(type: "uuid", nullable: false),
                Order = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_RoutineExercises", x => new { x.RoutineId, x.ExerciseId });
                table.ForeignKey(
                    name: "FK_RoutineExercises_Exercises_ExerciseId",
                    column: x => x.ExerciseId,
                    principalTable: "Exercises",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_RoutineExercises_Routines_RoutineId",
                    column: x => x.RoutineId,
                    principalTable: "Routines",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "WorkoutSets",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                WorkoutId = table.Column<Guid>(type: "uuid", nullable: false),
                ExerciseId = table.Column<Guid>(type: "uuid", nullable: false),
                Order = table.Column<int>(type: "integer", nullable: false),
                IsPlanned = table.Column<bool>(type: "boolean", nullable: false),
                Type = table.Column<int>(type: "integer", nullable: false),
                ToFailure = table.Column<bool>(type: "boolean", nullable: false),
                Reps = table.Column<int>(type: "integer", nullable: false),
                WeightKg = table.Column<decimal>(type: "numeric", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_WorkoutSets", x => x.Id);
                table.ForeignKey(
                    name: "FK_WorkoutSets_Exercises_ExerciseId",
                    column: x => x.ExerciseId,
                    principalTable: "Exercises",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Restrict);
                table.ForeignKey(
                    name: "FK_WorkoutSets_Workouts_WorkoutId",
                    column: x => x.WorkoutId,
                    principalTable: "Workouts",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "RoutineSets",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                RoutineId = table.Column<Guid>(type: "uuid", nullable: false),
                ExerciseId = table.Column<Guid>(type: "uuid", nullable: false),
                Order = table.Column<int>(type: "integer", nullable: false),
                Type = table.Column<int>(type: "integer", nullable: false),
                ToFailure = table.Column<bool>(type: "boolean", nullable: false),
                Reps = table.Column<int>(type: "integer", nullable: false),
                WeightKg = table.Column<decimal>(type: "numeric", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_RoutineSets", x => x.Id);
                table.ForeignKey(
                    name: "FK_RoutineSets_RoutineExercises_RoutineId_ExerciseId",
                    columns: x => new { x.RoutineId, x.ExerciseId },
                    principalTable: "RoutineExercises",
                    principalColumns: new[] { "RoutineId", "ExerciseId" },
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_BodyWeights_UserId",
            table: "BodyWeights",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Exercises_UserId",
            table: "Exercises",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_FavoriteFoods_FoodId",
            table: "FavoriteFoods",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_FoodId",
            table: "FoodIntakes",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_UserId",
            table: "FoodIntakes",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodPortions_FoodId",
            table: "FoodPortions",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_Foods_UserId_Barcode",
            table: "Foods",
            columns: new[] { "UserId", "Barcode" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_RecipeIngredients_FoodId",
            table: "RecipeIngredients",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_RoutineExercises_ExerciseId",
            table: "RoutineExercises",
            column: "ExerciseId");

        migrationBuilder.CreateIndex(
            name: "IX_Routines_UserId",
            table: "Routines",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_RoutineSets_RoutineId_ExerciseId",
            table: "RoutineSets",
            columns: new[] { "RoutineId", "ExerciseId" });

        migrationBuilder.CreateIndex(
            name: "IX_Sessions_UserId",
            table: "Sessions",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Users_Username",
            table: "Users",
            column: "Username",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_WaterIntakes_UserId",
            table: "WaterIntakes",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Workouts_UserId",
            table: "Workouts",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_WorkoutSets_ExerciseId",
            table: "WorkoutSets",
            column: "ExerciseId");

        migrationBuilder.CreateIndex(
            name: "IX_WorkoutSets_WorkoutId",
            table: "WorkoutSets",
            column: "WorkoutId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "BodyWeights");

        migrationBuilder.DropTable(
            name: "FavoriteFoods");

        migrationBuilder.DropTable(
            name: "FoodIntakes");

        migrationBuilder.DropTable(
            name: "FoodPortions");

        migrationBuilder.DropTable(
            name: "Goals");

        migrationBuilder.DropTable(
            name: "RecipeIngredients");

        migrationBuilder.DropTable(
            name: "RoutineSets");

        migrationBuilder.DropTable(
            name: "Sessions");

        migrationBuilder.DropTable(
            name: "UserSettings");

        migrationBuilder.DropTable(
            name: "WaterIntakes");

        migrationBuilder.DropTable(
            name: "WorkoutSets");

        migrationBuilder.DropTable(
            name: "Foods");

        migrationBuilder.DropTable(
            name: "RoutineExercises");

        migrationBuilder.DropTable(
            name: "Workouts");

        migrationBuilder.DropTable(
            name: "Exercises");

        migrationBuilder.DropTable(
            name: "Routines");

        migrationBuilder.DropTable(
            name: "Users");
    }
}
