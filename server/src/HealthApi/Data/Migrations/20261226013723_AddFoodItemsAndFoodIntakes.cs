using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261226013723_AddFoodItemsAndFoodIntakes : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "FoodItems",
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
                table.PrimaryKey("PK_FoodItems", x => x.Id);
                table.ForeignKey(
                    name: "FK_FoodItems_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id");
            });

        migrationBuilder.CreateTable(
            name: "FoodIntakes",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uuid", nullable: false),
                UserId = table.Column<Guid>(type: "uuid", nullable: false),
                FoodItemId = table.Column<Guid>(type: "uuid", nullable: false),
                QuantityGrams = table.Column<int>(type: "integer", nullable: false),
                MealType = table.Column<int>(type: "integer", nullable: false),
                RecordedAtUtc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_FoodIntakes", x => x.Id);
                table.ForeignKey(
                    name: "FK_FoodIntakes_FoodItems_FoodItemId",
                    column: x => x.FoodItemId,
                    principalTable: "FoodItems",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
                table.ForeignKey(
                    name: "FK_FoodIntakes_Users_UserId",
                    column: x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_FoodItemId",
            table: "FoodIntakes",
            column: "FoodItemId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodIntakes_UserId",
            table: "FoodIntakes",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_FoodItems_UserId",
            table: "FoodItems",
            column: "UserId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "FoodIntakes");

        migrationBuilder.DropTable(
            name: "FoodItems");
    }
}
