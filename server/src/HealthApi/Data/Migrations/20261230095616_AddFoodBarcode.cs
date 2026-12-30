using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230095616_AddFoodBarcode : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_Foods_UserId",
            table: "Foods");

        migrationBuilder.AddColumn<string>(
            name: "Barcode",
            table: "Foods",
            type: "text",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Foods_UserId_Barcode",
            table: "Foods",
            columns: new[] { "UserId", "Barcode" },
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(
            name: "IX_Foods_UserId_Barcode",
            table: "Foods");

        migrationBuilder.DropColumn(
            name: "Barcode",
            table: "Foods");

        migrationBuilder.CreateIndex(
            name: "IX_Foods_UserId",
            table: "Foods",
            column: "UserId");
    }
}
