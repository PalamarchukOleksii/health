using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230112727_AddRecipesAndPortions : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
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

        migrationBuilder.CreateIndex(
            name: "IX_FoodPortions_FoodId",
            table: "FoodPortions",
            column: "FoodId");

        migrationBuilder.CreateIndex(
            name: "IX_RecipeIngredients_FoodId",
            table: "RecipeIngredients",
            column: "FoodId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "FoodPortions");

        migrationBuilder.DropTable(
            name: "RecipeIngredients");
    }
}
