using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261229155227_Init : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                Email = table.Column<string>(type: "text", nullable: false),
                PasswordHash = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Users", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Exercises",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: true),
                Name = table.Column<string>(type: "text", nullable: false)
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
                ProteinGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false),
                CarbohydratesGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false),
                FatGramsPerGram = table.Column<decimal>(type: "numeric", nullable: false)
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
            name: "WaterIntakes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                AmountMl = table.Column<int>(type: "integer", nullable: false),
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
            name: "FoodIntakes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodId = table.Column<Guid>(type: "uuid", nullable: false),
                QuantityGrams = table.Column<int>(type: "integer", nullable: false),
                MealType = table.Column<int>(type: "integer", nullable: false),
                RecordedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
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
            name: "WorkoutSets",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                WorkoutId = table.Column<Guid>(type: "uuid", nullable: false),
                ExerciseId = table.Column<Guid>(type: "uuid", nullable: false),
                Order = table.Column<int>(type: "integer", nullable: false),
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

        migrationBuilder.CreateIndex(
            name: "IX_Exercises_UserId",
            table: "Exercises",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_FoodId",
            table: "FoodIntakes",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_UserId",
            table: "FoodIntakes",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Foods_UserId",
            table: "Foods",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_Users_Email",
            table: "Users",
            column: "Email",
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
            name: "FoodIntakes");

        migrationBuilder.DropTable(
            name: "WaterIntakes");

        migrationBuilder.DropTable(
            name: "WorkoutSets");

        migrationBuilder.DropTable(
            name: "Foods");

        migrationBuilder.DropTable(
            name: "Exercises");

        migrationBuilder.DropTable(
            name: "Workouts");

        migrationBuilder.DropTable(
            name: "Users");
    }
}
