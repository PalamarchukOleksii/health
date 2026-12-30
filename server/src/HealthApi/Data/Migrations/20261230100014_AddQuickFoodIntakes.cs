using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HealthApi.Data.Migrations;

/// <inheritdoc />
public partial class _20261230100014_AddQuickFoodIntakes : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterColumn<Guid>(
            name: "FoodId",
            table: "FoodIntakes",
            type: "uuid",
            nullable: true,
            oldClrType: typeof(Guid),
            oldType: "uuid");

        migrationBuilder.AddColumn<decimal>(
            name: "QuickCarbohydratesGrams",
            table: "FoodIntakes",
            type: "numeric",
            nullable: false,
            defaultValue: 0m);

        migrationBuilder.AddColumn<decimal>(
            name: "QuickFatGrams",
            table: "FoodIntakes",
            type: "numeric",
            nullable: false,
            defaultValue: 0m);

        migrationBuilder.AddColumn<string>(
            name: "QuickName",
            table: "FoodIntakes",
            type: "text",
            nullable: true);

        migrationBuilder.AddColumn<decimal>(
            name: "QuickProteinGrams",
            table: "FoodIntakes",
            type: "numeric",
            nullable: false,
            defaultValue: 0m);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "QuickCarbohydratesGrams",
            table: "FoodIntakes");

        migrationBuilder.DropColumn(
            name: "QuickFatGrams",
            table: "FoodIntakes");

        migrationBuilder.DropColumn(
            name: "QuickName",
            table: "FoodIntakes");

        migrationBuilder.DropColumn(
            name: "QuickProteinGrams",
            table: "FoodIntakes");

        migrationBuilder.AlterColumn<Guid>(
            name: "FoodId",
            table: "FoodIntakes",
            type: "uuid",
            nullable: false,
            defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
            oldClrType: typeof(Guid),
            oldType: "uuid",
            oldNullable: true);
    }
}
