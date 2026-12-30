using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230113808_AddDrinks : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "Drink",
            table: "WaterIntakes",
            type: "text",
            nullable: false,
            defaultValue: "Water");

        migrationBuilder.AddColumn<int>(
            name: "HydrationPercent",
            table: "WaterIntakes",
            type: "integer",
            nullable: false,
            defaultValue: 100);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "Drink",
            table: "WaterIntakes");

        migrationBuilder.DropColumn(
            name: "HydrationPercent",
            table: "WaterIntakes");
    }
}
