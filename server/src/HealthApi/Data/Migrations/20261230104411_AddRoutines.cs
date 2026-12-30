using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230104411_AddRoutines : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<Guid>(
            name: "RoutineId",
            table: "Workouts",
            type: "uuid",
            nullable: true);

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
            name: "IX_Workouts_RoutineId",
            table: "Workouts",
            column: "RoutineId");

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

        migrationBuilder.AddForeignKey(
            name: "FK_Workouts_Routines_RoutineId",
            table: "Workouts",
            column: "RoutineId",
            principalTable: "Routines",
            principalColumn: "Id",
            onDelete: ReferentialAction.SetNull);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Workouts_Routines_RoutineId",
            table: "Workouts");

        migrationBuilder.DropTable(
            name: "RoutineSets");

        migrationBuilder.DropTable(
            name: "RoutineExercises");

        migrationBuilder.DropTable(
            name: "Routines");

        migrationBuilder.DropIndex(
            name: "IX_Workouts_RoutineId",
            table: "Workouts");

        migrationBuilder.DropColumn(
            name: "RoutineId",
            table: "Workouts");
    }
}
