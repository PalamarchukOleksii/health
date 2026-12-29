using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261229210225_AddDailyGoals : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "DailyGoals",
            columns: table => new
            {
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                WaterMl = table.Column<int>(type: "integer", nullable: true),
                ProteinGrams = table.Column<int>(type: "integer", nullable: true),
                CarbohydratesGrams = table.Column<int>(type: "integer", nullable: true),
                FatGrams = table.Column<int>(type: "integer", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DailyGoals", x => x.UserId);
                table.ForeignKey(
                    name: "FK_DailyGoals_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "DailyGoals");
    }
}
