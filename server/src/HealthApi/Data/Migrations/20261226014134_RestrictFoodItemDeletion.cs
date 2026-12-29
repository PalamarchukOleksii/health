using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261226014134_RestrictFoodItemDeletion : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_FoodIntakes_FoodItems_FoodItemId",
            table: "FoodIntakes");

        migrationBuilder.AddForeignKey(
            name: "FK_FoodIntakes_FoodItems_FoodItemId",
            table: "FoodIntakes",
            column: "FoodItemId",
            principalTable: "FoodItems",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_FoodIntakes_FoodItems_FoodItemId",
            table: "FoodIntakes");

        migrationBuilder.AddForeignKey(
            name: "FK_FoodIntakes_FoodItems_FoodItemId",
            table: "FoodIntakes",
            column: "FoodItemId",
            principalTable: "FoodItems",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);
    }
}
