using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230104916_AddPlannedSets : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Workouts_Routines_RoutineId",
            table: "Workouts");

        migrationBuilder.DropIndex(
            name: "IX_Workouts_RoutineId",
            table: "Workouts");

        migrationBuilder.DropColumn(
            name: "RoutineId",
            table: "Workouts");

        migrationBuilder.AddColumn<bool>(
            name: "IsPlanned",
            table: "WorkoutSets",
            type: "boolean",
            nullable: false,
            defaultValue: false);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "IsPlanned",
            table: "WorkoutSets");

        migrationBuilder.AddColumn<Guid>(
            name: "RoutineId",
            table: "Workouts",
            type: "uuid",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Workouts_RoutineId",
            table: "Workouts",
            column: "RoutineId");

        migrationBuilder.AddForeignKey(
            name: "FK_Workouts_Routines_RoutineId",
            table: "Workouts",
            column: "RoutineId",
            principalTable: "Routines",
            principalColumn: "Id",
            onDelete: ReferentialAction.SetNull);
    }
}
